const sqlite3 = require('sqlite3').verbose();

console.log('🎮 Enhancing database for UVS game mode...');

// Connect to the database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Add game-specific fields to the cards table
async function enhanceDatabase() {
    try {
        console.log('🔧 Adding game-specific fields...');
        
        // Add fields for UVS game mechanics
        const alterQueries = [
            // Character stats
            'ALTER TABLE cards ADD COLUMN vitality INTEGER DEFAULT 20',
            'ALTER TABLE cards ADD COLUMN hand_size INTEGER DEFAULT 7',
            
            // Attack stats
            'ALTER TABLE cards ADD COLUMN damage INTEGER DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN speed INTEGER DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN attack_zone TEXT DEFAULT "mid"',
            
            // Block stats
            'ALTER TABLE cards ADD COLUMN block_modifier INTEGER DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN block_zone TEXT DEFAULT "mid"',
            
            // Check stats
            'ALTER TABLE cards ADD COLUMN difficulty INTEGER DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN control INTEGER DEFAULT 0',
            
            // Ability fields
            'ALTER TABLE cards ADD COLUMN enhances TEXT',
            'ALTER TABLE cards ADD COLUMN responses TEXT',
            'ALTER TABLE cards ADD COLUMN static_abilities TEXT',
            
            // Game state fields
            'ALTER TABLE cards ADD COLUMN committed BOOLEAN DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN face_down BOOLEAN DEFAULT 0',
            'ALTER TABLE cards ADD COLUMN sealed BOOLEAN DEFAULT 0',
            
            // Additional metadata
            'ALTER TABLE cards ADD COLUMN rarity TEXT',
            'ALTER TABLE cards ADD COLUMN keywords TEXT',
            'ALTER TABLE cards ADD COLUMN attuned TEXT'
        ];
        
        for (const query of alterQueries) {
            await new Promise((resolve, reject) => {
                db.run(query, (err) => {
                    if (err) {
                        // Field might already exist, that's okay
                        if (err.message.includes('duplicate column name')) {
                            console.log(`ℹ️  Field already exists: ${query.split(' ')[5]}`);
                            resolve();
                        } else {
                            console.error(`❌ Error adding field: ${err.message}`);
                            reject(err);
                        }
                    } else {
                        console.log(`✅ Added field: ${query.split(' ')[5]}`);
                        resolve();
                    }
                });
            });
        }
        
        console.log('✅ Database enhancement complete!');
        
        // Show updated structure
        console.log('\n📋 Updated database structure:');
        db.all("PRAGMA table_info(cards)", (err, rows) => {
            if (err) {
                console.error('❌ Error getting table info:', err.message);
            } else {
                rows.forEach(row => {
                    console.log(`   - ${row.name} (${row.type})`);
                });
            }
            
            // Close database
            db.close((err) => {
                if (err) {
                    console.error('❌ Error closing database:', err.message);
                } else {
                    console.log('\n🔒 Database connection closed');
                }
            });
        });
        
    } catch (error) {
        console.error('❌ Error enhancing database:', error.message);
        db.close();
    }
}

// Run the enhancement
enhanceDatabase();

