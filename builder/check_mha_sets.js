const sqlite3 = require('sqlite3').verbose();

console.log('🔍 CHECKING MHA SETS IN DATABASE VS IMAGE FOLDERS');
console.log('=' .repeat(60));

// Main function to check MHA sets
async function checkMHASets() {
    const db = new sqlite3.Database('cards.db');
    
    try {
        console.log('🔍 Querying database for MHA sets...');
        
        // Get all MHA sets from database
        const mhaSets = await new Promise((resolve, reject) => {
            db.all(`
                SELECT 
                    set_name,
                    COUNT(*) as card_count,
                    MIN(card_number) as min_number,
                    MAX(card_number) as max_number
                FROM cards 
                WHERE set_name LIKE '%My Hero Academia%' 
                   OR set_name LIKE '%MHA%'
                   OR set_name LIKE '%Hero%'
                   OR set_name LIKE '%Crimson%'
                   OR set_name LIKE '%League%'
                   OR set_name LIKE '%Undaunted%'
                   OR set_name LIKE '%Jet%'
                GROUP BY set_name 
                ORDER BY set_name
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get all sets from database for comparison
        const allSets = await new Promise((resolve, reject) => {
            db.all(`
                SELECT 
                    set_name,
                    COUNT(*) as card_count
                FROM cards 
                GROUP BY set_name 
                ORDER BY set_name
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get MHA image folders
        const fs = require('fs');
        const path = require('path');
        
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        const allFolders = fs.readdirSync(scrapedImagesPath).filter(item => {
            const itemPath = path.join(scrapedImagesPath, item);
            return fs.statSync(itemPath).isDirectory();
        });
        
        const mhaImageFolders = allFolders.filter(folder => 
            folder.toLowerCase().includes('mha') || 
            folder.toLowerCase().includes('hero')
        );
        
        // Print MHA sets in database
        console.log('\n📋 MHA SETS IN DATABASE:');
        console.log('=' .repeat(60));
        
        if (mhaSets.length === 0) {
            console.log('❌ No MHA sets found in database!');
        } else {
            mhaSets.forEach((set, index) => {
                console.log(`${index + 1}. "${set.set_name}"`);
                console.log(`   Cards: ${set.card_count}, Numbers: ${set.min_number}-${set.max_number}`);
            });
        }
        
        // Print MHA image folders
        console.log('\n📁 MHA IMAGE FOLDERS:');
        console.log('=' .repeat(60));
        
        if (mhaImageFolders.length === 0) {
            console.log('❌ No MHA image folders found!');
        } else {
            mhaImageFolders.forEach((folder, index) => {
                const folderPath = path.join(scrapedImagesPath, folder);
                const imageCount = fs.readdirSync(folderPath).filter(item => 
                    /\.(jpg|png|jpeg)$/i.test(item)
                ).length;
                console.log(`${index + 1}. ${folder} (${imageCount} images)`);
            });
        }
        
        // Show all sets for context
        console.log('\n📊 ALL SETS IN DATABASE (for reference):');
        console.log('=' .repeat(60));
        
        allSets.forEach((set, index) => {
            console.log(`${index + 1}. "${set.set_name}" (${set.card_count} cards)`);
        });
        
        // Analysis
        console.log('\n🔍 ANALYSIS:');
        console.log('=' .repeat(60));
        console.log(`📋 MHA sets in database: ${mhaSets.length}`);
        console.log(`📁 MHA image folders: ${mhaImageFolders.length}`);
        console.log(`📊 Total sets in database: ${allSets.length}`);
        
        if (mhaSets.length > 0 && mhaImageFolders.length > 0) {
            console.log('\n✅ MHA sets found in both database and images!');
            console.log('This suggests MHA content exists beyond just Dark Arc.');
        } else if (mhaSets.length === 0) {
            console.log('\n❌ No MHA sets found in database!');
            console.log('This suggests the database might only have Dark Arc or no MHA at all.');
        } else if (mhaImageFolders.length === 0) {
            console.log('\n❌ No MHA image folders found!');
            console.log('This suggests images might be missing or under different names.');
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        const results = {
            mhaSetsInDatabase: mhaSets,
            mhaImageFolders: mhaImageFolders.map(folder => ({
                folderName: folder,
                imageCount: fs.readdirSync(path.join(scrapedImagesPath, folder))
                    .filter(item => /\.(jpg|png|jpeg)$/i.test(item)).length
            })),
            allSetsInDatabase: allSets,
            analysis: {
                mhaSetsInDatabase: mhaSets.length,
                mhaImageFolders: mhaImageFolders.length,
                totalSetsInDatabase: allSets.length
            },
            analysisDate: new Date().toISOString()
        };
        
        fs.writeFileSync('mha_sets_analysis.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: mha_sets_analysis.json');
        
    } catch (error) {
        console.error('❌ Error during analysis:', error);
    } finally {
        db.close();
    }
}

// Run the analysis
checkMHASets().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});

