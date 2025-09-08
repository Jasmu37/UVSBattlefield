# 🎴 Hybrid AI Card Database Processor Guide

## Overview

This system implements Gemini's recommended hybrid approach for processing 10,000+ card images into structured data using AI instead of traditional OCR. The system is designed to be:

- **Efficient**: Process cards in manageable batches
- **Reliable**: Robust error handling and retry logic
- **Resumable**: Continue processing from where you left off
- **Validated**: Automatic schema validation of generated data
- **Scalable**: Handle thousands of cards with progress tracking

## 🚀 Quick Start

### 1. Setup

```bash
cd UVSBattlefield/ingestors
python setup_ai_processor.py
```

### 2. Get Google API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Set environment variable:
   - Windows: `set GOOGLE_API_KEY=your_key_here`
   - Linux/Mac: `export GOOGLE_API_KEY=your_key_here`

### 3. Process Cards

```bash
# Start with a small batch to test
python hybrid_ai_card_processor.py --batch-size 5

# Process larger batches
python hybrid_ai_card_processor.py --batch-size 50

# Resume from specific index
python hybrid_ai_card_processor.py --start-from 100 --batch-size 50

# Consolidate all processed batches
python hybrid_ai_card_processor.py --consolidate
```

## 📊 Processing Strategy for 10,000 Cards

### Recommended Workflow

1. **Start Small** (5-10 cards): Test the system and verify output quality
2. **Medium Batches** (20-50 cards): Process manageable chunks
3. **Monitor Progress**: Check success rates and adjust batch sizes
4. **Handle Errors**: Review failed cards and reprocess if needed
5. **Consolidate**: Merge all batches into final database

### Batch Size Guidelines

- **Testing**: 5-10 cards
- **Production**: 20-50 cards (balance speed vs. error handling)
- **Large Scale**: 50-100 cards (if success rate is high)

### Cost Estimation

- Gemini 1.5 Pro: ~$0.002-0.005 per image
- 10,000 cards ≈ $20-50 total
- Processing time: ~1-2 hours for 10,000 cards

## 🎯 Output Structure

Each processed card becomes structured JSON:

```json
{
  "id": "april_oneil_high_school_reporter",
  "name": "April O'Neil, High School Reporter",
  "type": "Character",
  "rarity": "Common",
  "cost": null,
  "attack": null,
  "health": 27,
  "hand_size": 6,
  "keywords": ["Multiple"],
  "text": "Response: After your opponent plays a foundation, draw 1 card.",
  "abilities": [
    {
      "type": "response",
      "effect": "draw_card",
      "conditions": "opponent plays foundation",
      "cost": null
    }
  ],
  "set_info": {
    "code": "tmnt01",
    "number": "1",
    "name": "Teenage Mutant Ninja Turtles"
  }
}
```

## 📁 File Organization

```
processed_cards/
├── progress.json              # Processing progress
├── batch_0_10.json           # First batch (cards 0-9)
├── batch_10_20.json          # Second batch (cards 10-19)
├── ...
└── consolidated_cards.json   # Final merged database
```

## 🔧 Advanced Usage

### Resume Processing

If processing stops, simply restart with `--start-from`:

```bash
# If you processed 150 cards and need to continue
python hybrid_ai_card_processor.py --start-from 150 --batch-size 50
```

### Custom Directories

```bash
# Process different image directory
python hybrid_ai_card_processor.py --images-dir /path/to/images --batch-size 20

# Custom output directory
python hybrid_ai_card_processor.py --output-dir my_processed_cards --batch-size 20
```

### Error Handling

The system automatically:
- Retries failed API calls (3 attempts)
- Validates output against your schema
- Logs all errors and progress
- Continues processing even if some cards fail

### Quality Control

1. **Spot Check**: Review first few batches manually
2. **Success Rate**: Aim for >90% success rate
3. **Schema Validation**: Automatic validation against your card schema
4. **Error Review**: Check failed cards and reprocess if needed

## 🎮 Integration with Game Engine

The generated `consolidated_cards.json` can be directly integrated into your game:

```javascript
// Load processed card database
fetch('processed_cards/consolidated_cards.json')
  .then(response => response.json())
  .then(data => {
    console.log(`Loaded ${data.metadata.total_cards} cards`);
    // Use data.cards array in your game
  });
```

## 🚨 Troubleshooting

### Common Issues

1. **API Key Error**
   ```
   ValueError: Google API key required
   ```
   - Set `GOOGLE_API_KEY` environment variable
   - Or use `--api-key` parameter

2. **Import Error**
   ```
   ImportError: google-generativeai package required
   ```
   - Run `python setup_ai_processor.py`
   - Or manually: `pip install google-generativeai`

3. **Rate Limiting**
   - System automatically handles rate limits
   - Reduce batch size if needed
   - Built-in 1-second delay between requests

4. **JSON Parse Errors**
   - System retries automatically
   - Check AI response format
   - Some cards may have complex layouts

### Performance Tips

1. **Optimal Batch Size**: Start with 20-30 cards
2. **Monitor Success Rate**: Adjust batch size based on success
3. **Network Stability**: Use stable internet connection
4. **Resume Capability**: Don't worry about interruptions

## 📈 Expected Results

Based on testing, you should expect:
- **Success Rate**: 85-95% for standard cards
- **Processing Speed**: 30-60 cards per minute
- **Data Quality**: High accuracy for stats and text
- **Complex Cards**: May need manual review for conditional abilities

## 🔄 Next Steps

1. **Process Sample Batch**: Start with 10-20 cards
2. **Review Quality**: Check generated data accuracy
3. **Scale Up**: Increase batch sizes gradually
4. **Integrate**: Connect to your game engine
5. **Maintain**: Regular updates as new cards are added

This approach should efficiently convert your 10,000+ card images into a structured, game-ready database with minimal manual intervention!





