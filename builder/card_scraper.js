const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class UniversusCardScraper {
    constructor() {
        this.baseUrl = 'https://universus.cards';
        this.apiUrl = 'https://universus.cards/api';
        this.downloadPath = path.join(__dirname, 'scraped_images');
        this.db = null;
        this.setupDatabase();
        this.setupDirectories();
    }

    setupDatabase() {
        this.db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection established');
    }

    setupDirectories() {
        if (!fs.existsSync(this.downloadPath)) {
            fs.mkdirSync(this.downloadPath, { recursive: true });
            console.log(`📁 Created download directory: ${this.downloadPath}`);
        }
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async fetchCardData(page = 1, limit = 100) {
        try {
            console.log(`📡 Fetching cards page ${page}...`);
            const response = await axios.get(`${this.apiUrl}/cards`, {
                params: {
                    page,
                    limit,
                    include: 'set,rarity,type'
                },
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            return response.data;
        } catch (error) {
            console.error(`❌ Error fetching card data page ${page}:`, error.message);
            return null;
        }
    }

    async fetchAllCards() {
        const allCards = [];
        let page = 1;
        let hasMore = true;

        console.log('🔄 Fetching all cards from universus.cards...');

        while (hasMore) {
            const data = await this.fetchCardData(page);
            if (!data || !data.data || data.data.length === 0) {
                hasMore = false;
                break;
            }

            allCards.push(...data.data);
            console.log(`📋 Fetched ${data.data.length} cards from page ${page} (Total: ${allCards.length})`);

            // Check if there are more pages
            if (data.data.length < 100) {
                hasMore = false;
            } else {
                page++;
                // Be respectful with rate limiting
                await this.delay(500);
            }
        }

        console.log(`✅ Total cards fetched: ${allCards.length}`);
        return allCards;
    }

    async downloadImage(imageUrl, filename) {
        try {
            const filePath = path.join(this.downloadPath, filename);
            
            // Skip if file already exists
            if (fs.existsSync(filePath)) {
                console.log(`⏭️  Skipping ${filename} (already exists)`);
                return true;
            }

            console.log(`⬇️  Downloading ${filename}...`);
            const response = await axios.get(imageUrl, {
                responseType: 'stream',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });

            const writer = fs.createWriteStream(filePath);
            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', () => {
                    const stats = fs.statSync(filePath);
                    console.log(`✅ Downloaded ${filename} (${(stats.size / 1024).toFixed(1)} KB)`);
                    resolve(true);
                });
                writer.on('error', reject);
            });
        } catch (error) {
            console.error(`❌ Error downloading ${filename}:`, error.message);
            return false;
        }
    }

    generateSafeFilename(card) {
        // Create a safe filename from card data
        const name = card.name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
        const set = card.set?.name?.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_') || 'unknown_set';
        const number = card.number || '000';
        
        return `${name}_${set}_${number}.jpg`;
    }

    async saveCardToDatabase(card) {
        return new Promise((resolve, reject) => {
            const filename = this.generateSafeFilename(card);
            const imagePath = `/scraped_images/${filename}`;
            
            const sql = `
                INSERT OR REPLACE INTO cards (
                    name, set_name, card_number, rarity, type, 
                    image_url, external_id, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
            `;
            
            this.db.run(sql, [
                card.name,
                card.set?.name || 'Unknown Set',
                card.number || '000',
                card.rarity?.name || 'Unknown',
                card.type?.name || 'Unknown',
                imagePath,
                card.id?.toString() || null
            ], function(err) {
                if (err) {
                    console.error(`❌ Database error for ${card.name}:`, err.message);
                    reject(err);
                } else {
                    console.log(`💾 Saved to database: ${card.name}`);
                    resolve(this.lastID);
                }
            });
        });
    }

    async scrapeCards(downloadImages = true, maxCards = null) {
        try {
            console.log('🚀 Starting Universus card scraping...');
            
            // Fetch all cards
            const cards = await this.fetchAllCards();
            
            if (maxCards) {
                cards.splice(maxCards);
                console.log(`📊 Limiting to ${maxCards} cards for testing`);
            }

            console.log(`📋 Processing ${cards.length} cards...`);

            let successCount = 0;
            let downloadCount = 0;

            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                console.log(`\n📋 Processing ${i + 1}/${cards.length}: ${card.name}`);

                try {
                    // Save to database
                    await this.saveCardToDatabase(card);
                    successCount++;

                    // Download image if requested and available
                    if (downloadImages && card.image_url) {
                        const filename = this.generateSafeFilename(card);
                        const success = await this.downloadImage(card.image_url, filename);
                        if (success) downloadCount++;
                        
                        // Rate limiting
                        await this.delay(200);
                    }

                } catch (error) {
                    console.error(`❌ Error processing ${card.name}:`, error.message);
                }
            }

            console.log(`\n✅ Scraping completed!`);
            console.log(`📊 Cards processed: ${successCount}/${cards.length}`);
            console.log(`🖼️  Images downloaded: ${downloadCount}`);
            console.log(`📁 Images saved to: ${this.downloadPath}`);

        } catch (error) {
            console.error('❌ Scraping failed:', error.message);
        } finally {
            this.closeDatabase();
        }
    }

    async testConnection() {
        try {
            console.log('🔍 Testing connection to universus.cards...');
            const response = await axios.get(`${this.baseUrl}/api/cards?limit=1`);
            console.log('✅ Connection successful!');
            console.log(`📊 Sample card: ${response.data.data[0]?.name || 'No cards found'}`);
            return true;
        } catch (error) {
            console.error('❌ Connection failed:', error.message);
            return false;
        }
    }

    closeDatabase() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('🔒 Database connection closed');
                }
            });
        }
    }
}

// CLI interface
async function main() {
    const scraper = new UniversusCardScraper();
    
    const args = process.argv.slice(2);
    const command = args[0];

    switch (command) {
        case 'test':
            await scraper.testConnection();
            break;
            
        case 'scrape':
            const downloadImages = args.includes('--images');
            const maxCards = args.find(arg => arg.startsWith('--limit='))?.split('=')[1];
            await scraper.scrapeCards(downloadImages, maxCards ? parseInt(maxCards) : null);
            break;
            
        default:
            console.log(`
🎴 Universus Card Scraper

Usage:
  node card_scraper.js test                    - Test connection to universus.cards
  node card_scraper.js scrape                  - Scrape all cards (metadata only)
  node card_scraper.js scrape --images         - Scrape all cards with images
  node card_scraper.js scrape --images --limit=10  - Scrape 10 cards with images

Examples:
  node card_scraper.js test
  node card_scraper.js scrape --images --limit=50
            `);
    }
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = UniversusCardScraper;
