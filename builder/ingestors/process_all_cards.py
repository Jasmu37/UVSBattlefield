#!/usr/bin/env python3
"""
🎴 Complete Card Database Generation Pipeline
Orchestrates the full process of converting 10,000+ card images to structured data.
"""

import os
import sys
import json
import time
import argparse
from pathlib import Path
from typing import List, Dict, Any

# Import our custom modules
try:
    from hybrid_ai_card_processor import HybridCardProcessor
    from validate_ai_output import AIOutputValidator
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Make sure you're running from the ingestors directory")
    sys.exit(1)

class CardDatabasePipeline:
    def __init__(self, images_dir: str, output_dir: str = "processed_cards", api_key: str = None):
        self.images_dir = Path(images_dir)
        self.output_dir = Path(output_dir)
        self.api_key = api_key or os.getenv("GOOGLE_API_KEY")
        
        if not self.api_key:
            raise ValueError("❌ Google API key required. Set GOOGLE_API_KEY environment variable.")
        
        if not self.images_dir.exists():
            raise ValueError(f"❌ Images directory not found: {images_dir}")
        
        self.processor = HybridCardProcessor(self.api_key, str(self.output_dir))
        self.validator = AIOutputValidator(str(self.output_dir))
        
    def estimate_job(self) -> Dict[str, Any]:
        """Estimate the processing job size and cost"""
        # Count image files
        image_files = []
        for ext in ['*.jpg', '*.jpeg', '*.png']:
            image_files.extend(self.images_dir.glob(ext))
        
        total_images = len(image_files)
        
        # Cost estimation (rough)
        cost_per_image = 0.003  # ~$0.003 per image for Gemini 1.5 Pro
        estimated_cost = total_images * cost_per_image
        
        # Time estimation (rough)
        images_per_minute = 30  # Conservative estimate
        estimated_minutes = total_images / images_per_minute
        
        return {
            "total_images": total_images,
            "estimated_cost": estimated_cost,
            "estimated_time_minutes": estimated_minutes,
            "estimated_time_hours": estimated_minutes / 60,
            "recommended_batch_size": min(50, max(10, total_images // 100))
        }
    
    def run_full_pipeline(self, batch_size: int = 50, max_batches: int = None, 
                         start_from: int = 0, validate_every: int = 5) -> Dict[str, Any]:
        """Run the complete pipeline with validation and monitoring"""
        
        print("🎴 COMPLETE CARD DATABASE GENERATION PIPELINE")
        print("=" * 60)
        
        # Job estimation
        job_estimate = self.estimate_job()
        print(f"📊 JOB ESTIMATION:")
        print(f"   Total Images: {job_estimate['total_images']:,}")
        print(f"   Estimated Cost: ${job_estimate['estimated_cost']:.2f}")
        print(f"   Estimated Time: {job_estimate['estimated_time_hours']:.1f} hours")
        print(f"   Recommended Batch Size: {job_estimate['recommended_batch_size']}")
        print()
        
        if job_estimate['total_images'] > 1000:
            confirm = input("⚠️  This is a large job. Continue? (y/N): ")
            if confirm.lower() != 'y':
                print("Operation cancelled.")
                return {}
        
        # Processing loop
        current_index = start_from
        batch_count = 0
        total_processed = 0
        total_errors = 0
        
        pipeline_start = time.time()
        
        while True:
            if max_batches and batch_count >= max_batches:
                print(f"🛑 Reached maximum batch limit ({max_batches})")
                break
            
            print(f"\n🔄 BATCH {batch_count + 1} - Processing cards {current_index} to {current_index + batch_size - 1}")
            print("-" * 50)
            
            # Process batch
            batch_start = time.time()
            cards = self.processor.process_batch(
                image_directory=str(self.images_dir),
                batch_size=batch_size,
                start_from=current_index
            )
            
            if not cards:
                print("✅ No more cards to process")
                break
            
            batch_time = time.time() - batch_start
            
            # Save batch results
            batch_name = f"batch_{current_index}_{len(cards)}"
            self.processor._save_batch_results(cards, batch_name)
            
            # Update counters
            total_processed += len(cards)
            total_errors += self.processor.error_count - total_errors
            current_index += batch_size
            batch_count += 1
            
            print(f"✅ Batch completed: {len(cards)} cards in {batch_time:.1f}s")
            print(f"📊 Session totals: {total_processed} processed, {total_errors} errors")
            
            # Periodic validation
            if batch_count % validate_every == 0:
                print(f"\n🔍 Running validation check...")
                analysis = self.validator.analyze_batch_files()
                if analysis:
                    success_rate = analysis["quality_metrics"].get("success_rate", 0)
                    print(f"📈 Current success rate: {success_rate:.1f}%")
                    
                    if success_rate < 70:
                        print("⚠️  Low success rate detected. Consider reviewing prompts or image quality.")
                        adjust = input("Continue processing? (y/N): ")
                        if adjust.lower() != 'y':
                            break
            
            # Rate limiting pause
            time.sleep(2)
        
        # Final processing
        pipeline_time = time.time() - pipeline_start
        
        print(f"\n🏁 PIPELINE COMPLETE")
        print("=" * 50)
        print(f"⏱️  Total time: {pipeline_time / 60:.1f} minutes")
        print(f"📊 Cards processed: {total_processed}")
        print(f"❌ Errors: {total_errors}")
        
        # Consolidate all batches
        print(f"\n🔄 Consolidating batches...")
        consolidated = self.processor.consolidate_batches()
        
        # Final validation
        print(f"\n🔍 Final validation...")
        final_analysis = self.validator.analyze_batch_files()
        
        if final_analysis:
            report = self.validator.generate_report(final_analysis)
            print(f"\n{report}")
            
            # Save detailed report
            self.validator.save_detailed_report(final_analysis)
        
        return {
            "total_processed": total_processed,
            "total_errors": total_errors,
            "processing_time": pipeline_time,
            "success_rate": final_analysis["quality_metrics"].get("success_rate", 0) if final_analysis else 0,
            "consolidated_file": str(self.output_dir / "consolidated_cards.json"),
            "analysis_report": str(self.output_dir / "analysis_report.json")
        }
    
    def quick_test(self, num_cards: int = 5) -> bool:
        """Run a quick test with a small number of cards"""
        print(f"🧪 QUICK TEST - Processing {num_cards} cards")
        print("-" * 40)
        
        cards = self.processor.process_batch(
            image_directory=str(self.images_dir),
            batch_size=num_cards,
            start_from=0
        )
        
        if not cards:
            print("❌ Quick test failed - no cards processed")
            return False
        
        # Save test results
        self.processor._save_batch_results(cards, f"test_{num_cards}")
        
        # Quick validation
        analysis = self.validator.analyze_batch_files()
        
        if analysis:
            success_rate = analysis["quality_metrics"].get("success_rate", 0)
            print(f"\n📊 Test Results:")
            print(f"   Cards processed: {len(cards)}")
            print(f"   Success rate: {success_rate:.1f}%")
            print(f"   Card types found: {list(analysis['card_types'].keys())}")
            
            if success_rate > 80:
                print("✅ Quick test passed! Ready for full processing.")
                return True
            else:
                print("⚠️  Quick test shows low success rate. Check configuration.")
                return False
        
        return len(cards) > 0

def main():
    parser = argparse.ArgumentParser(description="🎴 Complete Card Database Generation Pipeline")
    parser.add_argument("--images-dir", default="../assets/images/cards",
                       help="Directory containing card images")
    parser.add_argument("--output-dir", default="processed_cards",
                       help="Output directory for processed data")
    parser.add_argument("--batch-size", type=int, default=50,
                       help="Number of cards to process per batch")
    parser.add_argument("--max-batches", type=int,
                       help="Maximum number of batches to process")
    parser.add_argument("--start-from", type=int, default=0,
                       help="Index to start processing from")
    parser.add_argument("--validate-every", type=int, default=5,
                       help="Run validation every N batches")
    parser.add_argument("--quick-test", type=int, metavar="N",
                       help="Run quick test with N cards")
    parser.add_argument("--api-key", help="Google API key")
    
    args = parser.parse_args()
    
    try:
        pipeline = CardDatabasePipeline(
            images_dir=args.images_dir,
            output_dir=args.output_dir,
            api_key=args.api_key
        )
        
        if args.quick_test:
            success = pipeline.quick_test(args.quick_test)
            return 0 if success else 1
        else:
            results = pipeline.run_full_pipeline(
                batch_size=args.batch_size,
                max_batches=args.max_batches,
                start_from=args.start_from,
                validate_every=args.validate_every
            )
            
            if results:
                print(f"\n🎉 PIPELINE SUCCESS!")
                print(f"📁 Consolidated database: {results['consolidated_file']}")
                print(f"📊 Analysis report: {results['analysis_report']}")
                return 0
            else:
                return 1
    
    except Exception as e:
        print(f"❌ Pipeline error: {e}")
        return 1

if __name__ == "__main__":
    exit(main())





