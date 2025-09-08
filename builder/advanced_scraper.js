const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class AdvancedUniversusScraper {
    constructor() {
        this.baseUrl = 'https://universus.cards';
        this.apiUrl = 'https://universus.cards/api';
        this.downloadPath = path.join(__dirname, 'scraped_images');
        this.db = null;
        this.stats = {
            totalCards: 0,
            processedCards: 0,
            downloadedImages: 0,
            failedDownloads: 0,
            databaseErrors: 0
        };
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

    async makeRequest(url, params = {}, retries = 3) {
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const response = await axios.get(url, {
                    params,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                        'Accept': 'application/json',
                        'Accept-Language': 'en-US,en;q=0.9'
                    },
                    timeout: 30000
                });
                return response.data;
            } catch (error) {
                console.error(`❌ Request failed (attempt ${attempt}/${retries}):`, error.message);
                if (attempt === retries) throw error;
                await this.delay(1000 * attempt); // Exponential backoff
            }
        }
    }

    async fetchCardData(page = 1, limit = 100) {
        try {
            console.log(`📡 Fetching cards page ${page}...`);
            return await this.makeRequest(`${this.apiUrl}/cards`, {
                page,
                limit,
                include: 'set,rarity,type,image'
            });
        } catch (error) {
            console.error(`❌ Error fetching card data page ${page}:`, error.message);
            return null;
        }
    }

    async fetchSets() {
        try {
            console.log('📡 Fetching sets data...');
            return await this.makeRequest(`${this.apiUrl}/sets`);
        } catch (error) {
            console.error('❌ Error fetching sets:', error.message);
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
            this.stats.totalCards = allCards.length;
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
                },
                timeout: 30000
            });

            const writer = fs.createWriteStream(filePath);
            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', () => {
                    const stats = fs.statSync(filePath);
                    console.log(`✅ Downloaded ${filename} (${(stats.size / 1024).toFixed(1)} KB)`);
                    this.stats.downloadedImages++;
                    resolve(true);
                });
                writer.on('error', (err) => {
                    this.stats.failedDownloads++;
                    reject(err);
                });
            });
        } catch (error) {
            console.error(`❌ Error downloading ${filename}:`, error.message);
            this.stats.failedDownloads++;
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
                    this.stats.databaseErrors++;
                    reject(err);
                } else {
                    console.log(`💾 Saved to database: ${card.name}`);
                    this.stats.processedCards++;
                    resolve(this.lastID);
                }
            }.bind(this));
        });
    }

    printProgress() {
        const progress = ((this.stats.processedCards / this.stats.totalCards) * 100).toFixed(1);
        console.log(`\n📊 Progress: ${this.stats.processedCards}/${this.stats.totalCards} (${progress}%)`);
        console.log(`🖼️  Images downloaded: ${this.stats.downloadedImages}`);
        console.log(`❌ Failed downloads: ${this.stats.failedDownloads}`);
        console.log(`💾 Database errors: ${this.stats.databaseErrors}`);
    }

    async scrapeCards(downloadImages = true, maxCards = null) {
        try {
            console.log('🚀 Starting Advanced Universus card scraping...');
            
            // Fetch all cards
            const cards = await this.fetchAllCards();
            
            if (maxCards) {
                cards.splice(maxCards);
                console.log(`📊 Limiting to ${maxCards} cards for testing`);
                this.stats.totalCards = cards.length;
            }

            console.log(`📋 Processing ${cards.length} cards...`);

            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                console.log(`\n📋 Processing ${i + 1}/${cards.length}: ${card.name}`);

                try {
                    // Save to database
                    await this.saveCardToDatabase(card);

                    // Download image if requested and available
                    if (downloadImages && card.image_url) {
                        const filename = this.generateSafeFilename(card);
                        await this.downloadImage(card.image_url, filename);
                        
                        // Rate limiting
                        await this.delay(200);
                    }

                    // Print progress every 10 cards
                    if ((i + 1) % 10 === 0) {
                        this.printProgress();
                    }

                } catch (error) {
                    console.error(`❌ Error processing ${card.name}:`, error.message);
                }
            }

            console.log(`\n✅ Scraping completed!`);
            this.printProgress();
            console.log(`📁 Images saved to: ${this.downloadPath}`);

        } catch (error) {
            console.error('❌ Scraping failed:', error.message);
        } finally {
            this.closeDatabase();
        }
    }

    async scrapeSpecificSet(setName, downloadImages = true) {
        try {
            console.log(`🎯 Scraping cards from set: ${setName}`);
            
            // First get all sets to find the target set
            const setsData = await this.fetchSets();
            if (!setsData || !setsData.data) {
                console.error('❌ Could not fetch sets data');
                return;
            }

            const targetSet = setsData.data.find(set => 
                set.name.toLowerCase().includes(setName.toLowerCase())
            );

            if (!targetSet) {
                console.error(`❌ Set "${setName}" not found`);
                console.log('Available sets:');
                setsData.data.forEach(set => console.log(`  - ${set.name}`));
                return;
            }

            console.log(`✅ Found set: ${targetSet.name} (ID: ${targetSet.id})`);

            // Fetch cards from specific set
            const cardsData = await this.makeRequest(`${this.apiUrl}/cards`, {
                set_id: targetSet.id,
                limit: 1000,
                include: 'set,rarity,type,image'
            });

            if (!cardsData || !cardsData.data) {
                console.error('❌ Could not fetch cards for this set');
                return;
            }

            const cards = cardsData.data;
            console.log(`📋 Found ${cards.length} cards in ${targetSet.name}`);

            this.stats.totalCards = cards.length;

            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                console.log(`\n📋 Processing ${i + 1}/${cards.length}: ${card.name}`);

                try {
                    await this.saveCardToDatabase(card);

                    if (downloadImages && card.image_url) {
                        const filename = this.generateSafeFilename(card);
                        await this.downloadImage(card.image_url, filename);
                        await this.delay(200);
                    }

                } catch (error) {
                    console.error(`❌ Error processing ${card.name}:`, error.message);
                }
            }

            console.log(`\n✅ Set scraping completed!`);
            this.printProgress();

        } catch (error) {
            console.error('❌ Set scraping failed:', error.message);
        } finally {
            this.closeDatabase();
        }
    }

    async testConnection() {
        try {
            console.log('🔍 Testing connection to universus.cards...');
            const response = await this.makeRequest(`${this.apiUrl}/cards?limit=1`);
            console.log('✅ Connection successful!');
            console.log(`📊 Sample card: ${response.data[0]?.name || 'No cards found'}`);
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
    const scraper = new AdvancedUniversusScraper();
    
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
            
        case 'set':
            const setName = args[1];
            const setDownloadImages = args.includes('--images');
            if (!setName) {
                console.error('❌ Please provide a set name');
                return;
            }
            await scraper.scrapeSpecificSet(setName, setDownloadImages);
            break;
            
        default:
            console.log(`
🎴 Advanced Universus Card Scraper

Usage:
  node advanced_scraper.js test                    - Test connection to universus.cards
  node advanced_scraper.js scrape                  - Scrape all cards (metadata only)
  node advanced_scraper.js scrape --images         - Scrape all cards with images
  node advanced_scraper.js scrape --images --limit=10  - Scrape 10 cards with images
  node advanced_scraper.js set "Set Name"          - Scrape specific set (metadata only)
  node advanced_scraper.js set "Set Name" --images - Scrape specific set with images

Examples:
  node advanced_scraper.js test
  node advanced_scraper.js scrape --images --limit=50
  node advanced_scraper.js set "My Hero Academia" --images
            `);
    }
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = AdvancedUniversusScraper;
