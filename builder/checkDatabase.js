const sqlite3 = require('sqlite3').verbose();

console.log('🔍 Checking database image URLs...');

// Connect to database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Check a few sample cards
const query = `
    SELECT id, name, set_name, card_number, image_url 
    FROM cards 
    WHERE image_url IS NOT NULL 
    ORDER BY RANDOM() 
    LIMIT 10
`;

db.all(query, [], (err, rows) => {
    if (err) {
        console.error('❌ Error querying database:', err.message);
    } else {
        console.log('\n📋 Sample cards from database:');
        rows.forEach((row, index) => {
            console.log(`${index + 1}. ${row.name} (ID: ${row.id})`);
            console.log(`   Set: ${row.set_name} #${row.card_number}`);
            console.log(`   Image URL: ${row.image_url}`);
            console.log('');
        });
    }
    
    // Count cards with different URL patterns
    const countQuery = `
        SELECT 
            CASE 
                WHEN image_url LIKE 'https://uvsultra.com%' THEN 'uvsultra.com'
                WHEN image_url LIKE '/scraped_images%' THEN 'scraped_images'
                WHEN image_url LIKE '/combined_images%' THEN 'combined_images'
                ELSE 'other'
            END as url_type,
            COUNT(*) as count
        FROM cards 
        WHERE image_url IS NOT NULL
        GROUP BY url_type
    `;
    
    db.all(countQuery, [], (err, rows) => {
        if (err) {
            console.error('❌ Error counting URLs:', err.message);
        } else {
            console.log('📊 Image URL distribution:');
            rows.forEach(row => {
                console.log(`   ${row.url_type}: ${row.count} cards`);
            });
        }
        
        db.close((err) => {
            if (err) {
                console.error('❌ Error closing database:', err);
            } else {
                console.log('🔒 Database connection closed');
            }
        });
    });
});
