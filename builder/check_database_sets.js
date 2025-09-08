const sqlite3 = require('sqlite3').verbose();

console.log('🔍 Checking database set names and card numbers...');

const db = new sqlite3.Database('cards.db');

// Get all unique set names
db.all('SELECT DISTINCT set_name FROM cards ORDER BY set_name', (err, sets) => {
    if (err) {
        console.error('Error:', err);
        return;
    }
    
    console.log('\n📋 All set names in database:');
    console.log('=' .repeat(50));
    sets.forEach((set, index) => {
        console.log(`${index + 1}. ${set.set_name}`);
    });
    
    console.log(`\n📊 Total unique sets: ${sets.length}`);
    
    // Check for 4pointpromo specifically
    db.all('SELECT * FROM cards WHERE set_name LIKE "%4pointpromo%" LIMIT 10', (err, cards) => {
        if (err) {
            console.error('Error:', err);
            return;
        }
        
        console.log('\n🔍 Cards with "4pointpromo" in set name:');
        console.log('=' .repeat(50));
        if (cards.length === 0) {
            console.log('❌ No cards found with "4pointpromo" in set name');
        } else {
            cards.forEach(card => {
                console.log(`ID: ${card.id}, Name: ${card.name}, Set: ${card.set_name}, Number: ${card.card_number}`);
            });
        }
        
        // Check card number ranges
        db.all('SELECT MIN(card_number) as min_num, MAX(card_number) as max_num, COUNT(*) as count FROM cards', (err, stats) => {
            if (err) {
                console.error('Error:', err);
                return;
            }
            
            console.log('\n📊 Card number statistics:');
            console.log('=' .repeat(50));
            console.log(`Min card number: ${stats[0].min_num}`);
            console.log(`Max card number: ${stats[0].max_num}`);
            console.log(`Total cards: ${stats[0].count}`);
            
            // Check for cards with numbers 001-020
            db.all('SELECT * FROM cards WHERE card_number IN ("001", "002", "003", "004", "005", "006", "007", "008", "009", "010", "011", "012", "013", "014", "015", "016", "017", "018", "019", "020") LIMIT 20', (err, lowCards) => {
                if (err) {
                    console.error('Error:', err);
                    return;
                }
                
                console.log('\n🔍 Cards with numbers 001-020:');
                console.log('=' .repeat(50));
                if (lowCards.length === 0) {
                    console.log('❌ No cards found with numbers 001-020');
                } else {
                    lowCards.forEach(card => {
                        console.log(`Number: ${card.card_number}, Name: ${card.name}, Set: ${card.set_name}`);
                    });
                }
                
                db.close();
            });
        });
    });
});
