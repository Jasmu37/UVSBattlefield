const sqlite3 = require('sqlite3').verbose();

console.log('📊 ANALYZING CARD NUMBERS IN DATABASE');
console.log('=' .repeat(50));

// Main function to analyze card numbers
async function analyzeCardNumbers() {
    const db = new sqlite3.Database('cards.db');
    
    try {
        console.log('🔍 Querying database for card number analysis...');
        
        // Get total card count
        const totalCards = await new Promise((resolve, reject) => {
            db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
        
        // Get cards with card numbers
        const cardsWithNumbers = await new Promise((resolve, reject) => {
            db.get(`
                SELECT COUNT(*) as count 
                FROM cards 
                WHERE card_number IS NOT NULL AND card_number != ''
            `, (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
        
        // Get cards without card numbers
        const cardsWithoutNumbers = await new Promise((resolve, reject) => {
            db.get(`
                SELECT COUNT(*) as count 
                FROM cards 
                WHERE card_number IS NULL OR card_number = ''
            `, (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
        
        // Get analysis by set
        const setAnalysis = await new Promise((resolve, reject) => {
            db.all(`
                SELECT 
                    set_name,
                    COUNT(*) as total_cards,
                    SUM(CASE WHEN card_number IS NOT NULL AND card_number != '' THEN 1 ELSE 0 END) as cards_with_numbers,
                    SUM(CASE WHEN card_number IS NULL OR card_number = '' THEN 1 ELSE 0 END) as cards_without_numbers,
                    MIN(card_number) as min_card_number,
                    MAX(card_number) as max_card_number
                FROM cards 
                GROUP BY set_name 
                ORDER BY set_name
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get sample cards with and without numbers
        const sampleWithNumbers = await new Promise((resolve, reject) => {
            db.all(`
                SELECT id, name, set_name, card_number, type 
                FROM cards 
                WHERE card_number IS NOT NULL AND card_number != '' 
                ORDER BY set_name, card_number 
                LIMIT 20
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        const sampleWithoutNumbers = await new Promise((resolve, reject) => {
            db.all(`
                SELECT id, name, set_name, card_number, type 
                FROM cards 
                WHERE card_number IS NULL OR card_number = '' 
                ORDER BY set_name, name 
                LIMIT 20
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Print summary
        console.log('\n📊 CARD NUMBER ANALYSIS SUMMARY:');
        console.log('=' .repeat(50));
        console.log(`📄 Total cards in database: ${totalCards}`);
        console.log(`✅ Cards with card numbers: ${cardsWithNumbers}`);
        console.log(`❌ Cards without card numbers: ${cardsWithoutNumbers}`);
        console.log(`📈 Percentage with numbers: ${((cardsWithNumbers / totalCards) * 100).toFixed(1)}%`);
        
        // Show set-by-set analysis
        console.log('\n📋 ANALYSIS BY SET:');
        console.log('=' .repeat(80));
        console.log('Set Name'.padEnd(40) + 'Total'.padStart(8) + 'With #'.padStart(8) + 'Without #'.padStart(10) + 'Range'.padStart(15));
        console.log('-'.repeat(80));
        
        setAnalysis.forEach(set => {
            const setName = set.set_name || 'Unknown Set';
            const range = set.min_card_number && set.max_card_number ? 
                `${set.min_card_number}-${set.max_card_number}` : 'N/A';
            
            console.log(
                setName.substring(0, 39).padEnd(40) + 
                set.total_cards.toString().padStart(8) + 
                set.cards_with_numbers.toString().padStart(8) + 
                set.cards_without_numbers.toString().padStart(10) + 
                range.padStart(15)
            );
        });
        
        // Show sets with most cards without numbers
        const setsWithoutNumbers = setAnalysis
            .filter(set => set.cards_without_numbers > 0)
            .sort((a, b) => b.cards_without_numbers - a.cards_without_numbers);
        
        if (setsWithoutNumbers.length > 0) {
            console.log('\n❌ SETS WITH CARDS MISSING NUMBERS (Top 10):');
            console.log('=' .repeat(60));
            
            setsWithoutNumbers.slice(0, 10).forEach((set, index) => {
                console.log(`${index + 1}. ${set.set_name || 'Unknown Set'}`);
                console.log(`   Total: ${set.total_cards}, With numbers: ${set.cards_with_numbers}, Without: ${set.cards_without_numbers}`);
            });
            
            if (setsWithoutNumbers.length > 10) {
                console.log(`\n   ... and ${setsWithoutNumbers.length - 10} more sets with missing numbers`);
            }
        }
        
        // Show sample cards with numbers
        if (sampleWithNumbers.length > 0) {
            console.log('\n✅ SAMPLE CARDS WITH NUMBERS:');
            console.log('=' .repeat(60));
            
            sampleWithNumbers.forEach((card, index) => {
                console.log(`${index + 1}. ${card.name} (${card.set_name} #${card.card_number})`);
            });
        }
        
        // Show sample cards without numbers
        if (sampleWithoutNumbers.length > 0) {
            console.log('\n❌ SAMPLE CARDS WITHOUT NUMBERS:');
            console.log('=' .repeat(60));
            
            sampleWithoutNumbers.forEach((card, index) => {
                console.log(`${index + 1}. ${card.name} (${card.set_name})`);
            });
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        const results = {
            summary: {
                totalCards: totalCards,
                cardsWithNumbers: cardsWithNumbers,
                cardsWithoutNumbers: cardsWithoutNumbers,
                percentageWithNumbers: ((cardsWithNumbers / totalCards) * 100).toFixed(1) + '%'
            },
            setAnalysis: setAnalysis,
            sampleWithNumbers: sampleWithNumbers,
            sampleWithoutNumbers: sampleWithoutNumbers,
            setsWithoutNumbers: setsWithoutNumbers.slice(0, 20),
            analysisDate: new Date().toISOString()
        };
        
        const fs = require('fs');
        fs.writeFileSync('card_number_analysis.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: card_number_analysis.json');
        
        console.log('\n🎉 Analysis complete! Check card_number_analysis.json for detailed results.');
        
    } catch (error) {
        console.error('❌ Error during analysis:', error);
    } finally {
        db.close();
    }
}

// Run the analysis
analyzeCardNumbers().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
