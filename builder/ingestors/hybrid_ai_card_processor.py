#!/usr/bin/env python3
"""
🎴 Hybrid AI Card Database Processor
Uses AI to generate structured card data from images and text, following Gemini's recommended approach.
"""

import os
import json
import time
import base64
import requests
import argparse
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, asdict
import jsonschema
from PIL import Image
import io

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False
    print("⚠️  google-generativeai not installed. Install with: pip install google-generativeai")

@dataclass
class CardData:
    """Structured card data matching your schema"""
    id: str
    name: str
    type: str
    rarity: str
    cost: Optional[int] = None
    attack: Optional[int] = None
    health: Optional[int] = None
    hand_size: Optional[int] = None
    keywords: List[str] = None
    text: Optional[str] = None
    abilities: List[Dict[str, Any]] = None
    set_info: Dict[str, Any] = None
    image_url: Optional[str] = None
    
    def __post_init__(self):
        if self.keywords is None:
            self.keywords = []
        if self.abilities is None:
            self.abilities = []
        if self.set_info is None:
            self.set_info = {}

class HybridCardProcessor:
    def __init__(self, api_key: str = None, output_dir: str = "processed_cards"):
        self.api_key = api_key or os.getenv("GOOGLE_API_KEY")
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        
        if not self.api_key:
            raise ValueError("❌ Google API key required. Set GOOGLE_API_KEY environment variable.")
        
        if GEMINI_AVAILABLE:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-pro')
        else:
            raise ImportError("❌ google-generativeai package required")
        
        # Load existing card schema for validation
        self.schema = self._load_schema()
        
        # Progress tracking
        self.processed_count = 0
        self.error_count = 0
        self.progress_file = self.output_dir / "progress.json"
        self.load_progress()
        
    def _load_schema(self) -> Dict:
        """Load the card schema for validation"""
        schema_path = Path("../card_db/schema/cards.schema.json")
        if schema_path.exists():
            with open(schema_path) as f:
                return json.load(f)
        return {}
    
    def load_progress(self):
        """Load processing progress from previous runs"""
        if self.progress_file.exists():
            with open(self.progress_file) as f:
                progress = json.load(f)
                self.processed_count = progress.get('processed_count', 0)
                self.error_count = progress.get('error_count', 0)
                print(f"📊 Resuming from: {self.processed_count} processed, {self.error_count} errors")
    
    def save_progress(self):
        """Save current progress"""
        progress = {
            'processed_count': self.processed_count,
            'error_count': self.error_count,
            'timestamp': time.time()
        }
        with open(self.progress_file, 'w') as f:
            json.dump(progress, f, indent=2)
    
    def prepare_image_for_ai(self, image_path: str) -> str:
        """Prepare image for AI processing - resize and encode"""
        try:
            with Image.open(image_path) as img:
                # Resize if too large (Gemini has size limits)
                max_size = (1024, 1024)
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
                
                # Convert to RGB if needed
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                
                # Save to bytes
                buffer = io.BytesIO()
                img.save(buffer, format='JPEG', quality=85)
                buffer.seek(0)
                
                return buffer.getvalue()
        except Exception as e:
            print(f"❌ Error preparing image {image_path}: {e}")
            return None
    
    def create_ai_prompt(self) -> str:
        """Create the structured prompt for AI processing"""
        return """You are a data extraction specialist for the UVS (Universal Fighting System) card game. 
Your task is to analyze card images and extract structured data.

IMPORTANT INSTRUCTIONS:
1. Extract ALL visible text and numbers from the card
2. Identify card type (Character, Attack, Asset, Foundation, etc.)
3. Extract stats: cost, attack, health, hand_size (for characters)
4. Extract abilities and keywords
5. Generate a clean, safe filename-compatible ID

OUTPUT FORMAT (JSON only, no other text):
{
  "id": "safe_filename_id",
  "name": "Full Card Name",
  "type": "Character|Attack|Asset|Foundation|Other",
  "rarity": "Common|Uncommon|Rare|Ultra Rare|Promo",
  "cost": null_or_integer,
  "attack": null_or_integer,
  "health": null_or_integer,
  "hand_size": null_or_integer,
  "keywords": ["keyword1", "keyword2"],
  "text": "Full card text",
  "abilities": [
    {
      "type": "ability_type",
      "effect": "description",
      "conditions": "when/if conditions",
      "cost": "resource cost if any"
    }
  ],
  "set_info": {
    "code": "set_code",
    "number": "card_number",
    "name": "set_name"
  }
}

RULES:
- If a field is not visible/applicable, use null
- For keywords, extract exact terms like "Multiple", "Weapon", "Ranged", etc.
- For abilities, break down complex text into structured components
- ID should be lowercase, underscore-separated, filename-safe
- Be precise with numbers - double-check stats
- If text is unclear, note it in the text field but make your best interpretation

Analyze this card image:"""

    def process_single_card(self, image_path: str, card_name_hint: str = None) -> Optional[CardData]:
        """Process a single card image using AI"""
        try:
            print(f"🔍 Processing: {Path(image_path).name}")
            
            # Prepare image
            image_data = self.prepare_image_for_ai(image_path)
            if not image_data:
                return None
            
            # Create prompt
            prompt = self.create_ai_prompt()
            if card_name_hint:
                prompt += f"\n\nHINT: This card might be named '{card_name_hint}'"
            
            # Make API call with retry logic
            for attempt in range(3):
                try:
                    response = self.model.generate_content([
                        prompt,
                        {"mime_type": "image/jpeg", "data": image_data}
                    ])
                    
                    # Parse response
                    response_text = response.text.strip()
                    
                    # Clean up response (remove markdown code blocks if present)
                    if response_text.startswith('```json'):
                        response_text = response_text[7:]
                    if response_text.endswith('```'):
                        response_text = response_text[:-3]
                    
                    # Parse JSON
                    card_data_dict = json.loads(response_text)
                    
                    # Create CardData object
                    card_data = CardData(**card_data_dict)
                    
                    # Validate against schema if available
                    if self.schema:
                        try:
                            # Convert to dict for validation
                            validation_dict = asdict(card_data)
                            # Restructure for schema validation
                            validation_dict['set'] = validation_dict.pop('set_info', {})
                            validation_dict['image'] = {'url': validation_dict.pop('image_url')}
                            
                            jsonschema.validate(validation_dict, self.schema)
                        except jsonschema.ValidationError as ve:
                            print(f"⚠️  Schema validation warning: {ve.message}")
                    
                    self.processed_count += 1
                    return card_data
                    
                except json.JSONDecodeError as e:
                    print(f"⚠️  JSON parse error (attempt {attempt + 1}): {e}")
                    if attempt == 2:
                        print(f"Raw response: {response_text[:200]}...")
                        
                except Exception as e:
                    print(f"⚠️  API error (attempt {attempt + 1}): {e}")
                    if attempt < 2:
                        time.sleep(2 ** attempt)  # Exponential backoff
                    
            self.error_count += 1
            return None
            
        except Exception as e:
            print(f"❌ Error processing {image_path}: {e}")
            self.error_count += 1
            return None
    
    def process_batch(self, image_directory: str, batch_size: int = 10, 
                     start_from: int = 0) -> List[CardData]:
        """Process a batch of card images"""
        image_dir = Path(image_directory)
        if not image_dir.exists():
            print(f"❌ Directory not found: {image_directory}")
            return []
        
        # Get all image files
        image_files = []
        for ext in ['*.jpg', '*.jpeg', '*.png']:
            image_files.extend(image_dir.glob(ext))
        
        image_files = sorted(image_files)[start_from:]
        
        print(f"🎴 Found {len(image_files)} images to process")
        print(f"📊 Starting from index {start_from}")
        
        processed_cards = []
        batch_count = 0
        
        for i, image_path in enumerate(image_files):
            if batch_count >= batch_size:
                print(f"🔄 Batch limit reached ({batch_size}). Use --start-from {start_from + i} to continue.")
                break
                
            # Extract card name hint from filename if available
            card_name_hint = self._extract_name_from_filename(image_path.name)
            
            card_data = self.process_single_card(str(image_path), card_name_hint)
            
            if card_data:
                processed_cards.append(card_data)
                print(f"✅ {card_data.name} ({card_data.type})")
            else:
                print(f"❌ Failed to process {image_path.name}")
            
            batch_count += 1
            
            # Save progress periodically
            if batch_count % 5 == 0:
                self.save_progress()
                self._save_batch_results(processed_cards, f"batch_{start_from}_{batch_count}")
            
            # Rate limiting
            time.sleep(1)
        
        return processed_cards
    
    def _extract_name_from_filename(self, filename: str) -> Optional[str]:
        """Extract card name hint from filename"""
        # Remove extension
        name = Path(filename).stem
        
        # Replace underscores and clean up
        name = name.replace('_', ' ')
        
        # Remove common suffixes
        suffixes = [' hand size', ' health', ' enhanced', ' original', ' preview']
        for suffix in suffixes:
            if name.lower().endswith(suffix):
                name = name[:-len(suffix)]
        
        return name.strip() if name.strip() else None
    
    def _save_batch_results(self, cards: List[CardData], batch_name: str):
        """Save batch results to file"""
        output_file = self.output_dir / f"{batch_name}.json"
        
        cards_dict = {
            "batch_info": {
                "name": batch_name,
                "count": len(cards),
                "timestamp": time.time()
            },
            "cards": [asdict(card) for card in cards]
        }
        
        with open(output_file, 'w') as f:
            json.dump(cards_dict, f, indent=2)
        
        print(f"💾 Saved batch to: {output_file}")
    
    def consolidate_batches(self) -> Dict:
        """Consolidate all batch files into a single database"""
        all_cards = []
        batch_files = list(self.output_dir.glob("batch_*.json"))
        
        print(f"🔄 Consolidating {len(batch_files)} batch files...")
        
        for batch_file in batch_files:
            with open(batch_file) as f:
                batch_data = json.load(f)
                all_cards.extend(batch_data.get('cards', []))
        
        consolidated = {
            "metadata": {
                "total_cards": len(all_cards),
                "processed_batches": len(batch_files),
                "generation_timestamp": time.time(),
                "generator": "hybrid_ai_card_processor"
            },
            "cards": all_cards
        }
        
        output_file = self.output_dir / "consolidated_cards.json"
        with open(output_file, 'w') as f:
            json.dump(consolidated, f, indent=2)
        
        print(f"✅ Consolidated database saved: {output_file}")
        print(f"📊 Total cards: {len(all_cards)}")
        
        return consolidated

def main():
    parser = argparse.ArgumentParser(description="🎴 Hybrid AI Card Database Processor")
    parser.add_argument("--images-dir", default="../assets/images/cards", 
                       help="Directory containing card images")
    parser.add_argument("--batch-size", type=int, default=10,
                       help="Number of cards to process in this batch")
    parser.add_argument("--start-from", type=int, default=0,
                       help="Index to start processing from")
    parser.add_argument("--api-key", help="Google API key (or set GOOGLE_API_KEY env var)")
    parser.add_argument("--consolidate", action="store_true",
                       help="Consolidate existing batch files")
    parser.add_argument("--output-dir", default="processed_cards",
                       help="Output directory for processed data")
    
    args = parser.parse_args()
    
    print("🎴 HYBRID AI CARD DATABASE PROCESSOR")
    print("=" * 50)
    print("🤖 Using Gemini AI for structured data extraction")
    print("📊 Processing approach: Image + AI → Structured JSON")
    print("=" * 50)
    
    try:
        processor = HybridCardProcessor(
            api_key=args.api_key,
            output_dir=args.output_dir
        )
        
        if args.consolidate:
            processor.consolidate_batches()
        else:
            cards = processor.process_batch(
                image_directory=args.images_dir,
                batch_size=args.batch_size,
                start_from=args.start_from
            )
            
            if cards:
                batch_name = f"batch_{args.start_from}_{len(cards)}"
                processor._save_batch_results(cards, batch_name)
            
            processor.save_progress()
            
            print(f"\n📊 Session Summary:")
            print(f"✅ Processed: {processor.processed_count}")
            print(f"❌ Errors: {processor.error_count}")
            print(f"💾 Output: {processor.output_dir}")
            
            if processor.processed_count > 0:
                success_rate = (processor.processed_count / 
                              (processor.processed_count + processor.error_count)) * 100
                print(f"📈 Success Rate: {success_rate:.1f}%")
    
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())

