const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

console.log('🔍 IDENTIFYING UNIQUE IMAGES FROM COMBINED_IMAGES');
console.log('=' .repeat(60));

// Function to parse filename and extract set code
function parseFilename(filename) {
    const nameWithoutExt = filename.replace(/\.(jpg|png|jpeg)$/i, '');
    
    // Multiple parsing strategies for different filename formats
    
    // Strategy 1: {set}_{number}.jpg (e.g., tmnt01_001.jpg)
    let match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[2],
            cardName: null,
            parsingMethod: 'set_number'
        };
    }
    
    // Strategy 2: {name}_{set}_{number}.jpg (e.g., ryu_streetfighter_001.jpg)
    match = nameWithoutExt.match(/^(.+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[2],
            cardNumber: match[3],
            cardName: match[1].replace(/_/g, ' '),
            parsingMethod: 'name_set_number'
        };
    }
    
    // Strategy 3: {set}_{name}_{number}.jpg (e.g., streetfighter_ryu_001.jpg)
    match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(.+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[3],
            cardName: match[2].replace(/_/g, ' '),
            parsingMethod: 'set_name_number'
        };
    }
    
    // Strategy 4: {binary}_{set}_{number}.jpg (e.g., 1010_streetfighter_001.jpg)
    match = nameWithoutExt.match(/^([01]+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[2],
            cardNumber: match[3],
            cardName: null,
            parsingMethod: 'binary_set_number'
        };
    }
    
    // Strategy 5: Just look for any number at the end
    match = nameWithoutExt.match(/^(.+?)(\d+)$/);
    if (match) {
        const prefix = match[1].replace(/_/g, ' ').trim();
        return {
            setCode: null,
            cardNumber: match[2],
            cardName: prefix,
            parsingMethod: 'name_number'
        };
    }
    
    return null;
}

// Function to normalize text for comparison
function normalizeText(text) {
    if (!text) return '';
    return text.toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .trim();
}

// Function to normalize card number
function normalizeCardNumber(cardNumber) {
    return parseInt(cardNumber, 10).toString();
}

// Function to find probable matches in database
async function findProbableMatches(db, parsedData) {
    const matches = [];
    
    try {
        // If we have a set code, try to find cards in that set
        if (parsedData.setCode) {
            const setCards = await new Promise((resolve, reject) => {
                db.all(`
                    SELECT id, name, set_name, card_number, type, image_url 
                    FROM cards 
                    WHERE set_name LIKE ? OR set_name LIKE ?
                    ORDER BY card_number
                `, [`%${parsedData.setCode}%`, `%${parsedData.setCode.toUpperCase()}%`], (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            });
            
            // Score each potential match
            setCards.forEach(card => {
                let score = 0;
                let reasons = [];
                
                // Score by card number match
                if (parsedData.cardNumber && card.card_number) {
                    const normalizedFileNumber = normalizeCardNumber(parsedData.cardNumber);
                    const normalizedDbNumber = normalizeCardNumber(card.card_number);
                    
                    if (normalizedFileNumber === normalizedDbNumber) {
                        score += 50;
                        reasons.push('exact_card_number');
                    } else if (Math.abs(parseInt(normalizedFileNumber) - parseInt(normalizedDbNumber)) <= 5) {
                        score += 20;
                        reasons.push('close_card_number');
                    }
                }
                
                // Score by card name match
                if (parsedData.cardName && card.name) {
                    const normalizedFileName = normalizeText(parsedData.cardName);
                    const normalizedDbName = normalizeText(card.name);
                    
                    if (normalizedFileName === normalizedDbName) {
                        score += 40;
                        reasons.push('exact_card_name');
                    } else if (normalizedFileName.includes(normalizedDbName) || normalizedDbName.includes(normalizedFileName)) {
                        score += 25;
                        reasons.push('partial_card_name');
                    }
                }
                
                // Score by set name match
                if (parsedData.setCode && card.set_name) {
                    const normalizedFileSet = normalizeText(parsedData.setCode);
                    const normalizedDbSet = normalizeText(card.set_name);
                    
                    if (normalizedFileSet === normalizedDbSet) {
                        score += 30;
                        reasons.push('exact_set_name');
                    } else if (normalizedFileSet.includes(normalizedDbSet) || normalizedDbSet.includes(normalizedFileSet)) {
                        score += 15;
                        reasons.push('partial_set_name');
                    }
                }
                
                if (score > 0) {
                    matches.push({
                        card: card,
                        score: score,
                        reasons: reasons,
                        parsedData: parsedData
                    });
                }
            });
        }
        
        // If we don't have a set code but have a card name, search by name
        else if (parsedData.cardName) {
            const nameCards = await new Promise((resolve, reject) => {
                db.all(`
                    SELECT id, name, set_name, card_number, type, image_url 
                    FROM cards 
                    WHERE name LIKE ?
                    ORDER BY set_name, card_number
                `, [`%${parsedData.cardName}%`], (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            });
            
            nameCards.forEach(card => {
                let score = 0;
                let reasons = [];
                
                const normalizedFileName = normalizeText(parsedData.cardName);
                const normalizedDbName = normalizeText(card.name);
                
                if (normalizedFileName === normalizedDbName) {
                    score += 40;
                    reasons.push('exact_card_name');
                } else if (normalizedFileName.includes(normalizedDbName) || normalizedDbName.includes(normalizedFileName)) {
                    score += 25;
                    reasons.push('partial_card_name');
                }
                
                if (score > 0) {
                    matches.push({
                        card: card,
                        score: score,
                        reasons: reasons,
                        parsedData: parsedData
                    });
                }
            });
        }
        
        // Sort by score (highest first)
        matches.sort((a, b) => b.score - a.score);
        
    } catch (error) {
        console.error('Error finding matches:', error);
    }
    
    return matches;
}

// Main function
async function identifyUniqueImages() {
    const db = new sqlite3.Database('cards.db');
    
    try {
        console.log('📁 Reading image folders...');
        
        // Read combined_images folder
        const combinedImagesPath = path.join(__dirname, 'combined_images');
        const combinedFiles = fs.readdirSync(combinedImagesPath)
            .filter(file => /\.(jpg|png|jpeg)$/i.test(file));
        
        console.log(`📊 Found ${combinedFiles.length} files in combined_images`);
        
        // Read scraped_images folder
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        const scrapedFiles = fs.readdirSync(scrapedImagesPath)
            .filter(file => /\.(jpg|png|jpeg)$/i.test(file));
        
        console.log(`📊 Found ${scrapedFiles.length} files in scraped_images`);
        
        // Find unique files (in combined but not in scraped)
        const scrapedFileSet = new Set(scrapedFiles);
        const uniqueFiles = combinedFiles.filter(file => !scrapedFileSet.has(file));
        
        console.log(`🔍 Found ${uniqueFiles.length} unique files in combined_images`);
        
        if (uniqueFiles.length === 0) {
            console.log('✅ No unique files found! All combined_images are already in scraped_images.');
            return;
        }
        
        // Process each unique file
        console.log('\n🔄 Analyzing unique files...');
        
        const results = {
            totalUniqueFiles: uniqueFiles.length,
            successfullyParsed: 0,
            parsingErrors: 0,
            probableMatches: [],
            noMatches: [],
            analysisDate: new Date().toISOString()
        };
        
        for (let i = 0; i < uniqueFiles.length; i++) {
            const filename = uniqueFiles[i];
            
            if (i % 100 === 0) {
                console.log(`  Processing ${i + 1}/${uniqueFiles.length} files...`);
            }
            
            // Parse filename
            const parsed = parseFilename(filename);
            
            if (!parsed) {
                results.parsingErrors++;
                results.noMatches.push({
                    filename: filename,
                    reason: 'Could not parse filename format'
                });
                continue;
            }
            
            results.successfullyParsed++;
            
            // Find probable matches
            const matches = await findProbableMatches(db, parsed);
            
            if (matches.length > 0) {
                // Take the best match
                const bestMatch = matches[0];
                results.probableMatches.push({
                    filename: filename,
                    parsedData: parsed,
                    bestMatch: {
                        cardId: bestMatch.card.id,
                        cardName: bestMatch.card.name,
                        setName: bestMatch.card.set_name,
                        cardNumber: bestMatch.card.card_number,
                        type: bestMatch.card.type,
                        currentImageUrl: bestMatch.card.image_url,
                        score: bestMatch.score,
                        reasons: bestMatch.reasons
                    },
                    allMatches: matches.slice(0, 3).map(match => ({
                        cardId: match.card.id,
                        cardName: match.card.name,
                        setName: match.card.set_name,
                        cardNumber: match.card.card_number,
                        score: match.score,
                        reasons: match.reasons
                    }))
                });
            } else {
                results.noMatches.push({
                    filename: filename,
                    parsedData: parsed,
                    reason: 'No database matches found'
                });
            }
        }
        
        // Print summary
        console.log('\n🎉 ANALYSIS COMPLETE!');
        console.log('=' .repeat(50));
        console.log(`📊 Total unique files: ${results.totalUniqueFiles}`);
        console.log(`✅ Successfully parsed: ${results.successfullyParsed}`);
        console.log(`❌ Parsing errors: ${results.parsingErrors}`);
        console.log(`🎯 Probable matches found: ${results.probableMatches.length}`);
        console.log(`❓ No matches: ${results.noMatches.length}`);
        
        // Show some probable matches
        if (results.probableMatches.length > 0) {
            console.log('\n🎯 SAMPLE PROBABLE MATCHES:');
            console.log('=' .repeat(50));
            
            results.probableMatches.slice(0, 10).forEach((match, index) => {
                console.log(`\n${index + 1}. ${match.filename}`);
                console.log(`   Parsed: ${match.parsedData.parsingMethod} - Set: ${match.parsedData.setCode || 'N/A'}, Number: ${match.parsedData.cardNumber || 'N/A'}, Name: ${match.parsedData.cardName || 'N/A'}`);
                console.log(`   Best Match: ${match.bestMatch.cardName} (${match.bestMatch.setName} #${match.bestMatch.cardNumber})`);
                console.log(`   Score: ${match.bestMatch.score}/100 (${match.bestMatch.reasons.join(', ')})`);
                console.log(`   Current Image: ${match.bestMatch.currentImageUrl ? 'Has image' : 'No image'}`);
            });
            
            if (results.probableMatches.length > 10) {
                console.log(`\n   ... and ${results.probableMatches.length - 10} more probable matches`);
            }
        }
        
        // Show some unmatched files
        if (results.noMatches.length > 0) {
            console.log('\n❓ SAMPLE UNMATCHED FILES:');
            console.log('=' .repeat(50));
            
            results.noMatches.slice(0, 10).forEach((unmatched, index) => {
                console.log(`${index + 1}. ${unmatched.filename} - ${unmatched.reason}`);
            });
            
            if (results.noMatches.length > 10) {
                console.log(`\n   ... and ${results.noMatches.length - 10} more unmatched files`);
            }
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        fs.writeFileSync('unique_images_analysis.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: unique_images_analysis.json');
        
        // Create a summary report
        const summaryReport = {
            summary: {
                totalUniqueFiles: results.totalUniqueFiles,
                probableMatches: results.probableMatches.length,
                noMatches: results.noMatches.length,
                successRate: ((results.probableMatches.length / results.totalUniqueFiles) * 100).toFixed(1) + '%'
            },
            highConfidenceMatches: results.probableMatches.filter(match => match.bestMatch.score >= 70),
            mediumConfidenceMatches: results.probableMatches.filter(match => match.bestMatch.score >= 40 && match.bestMatch.score < 70),
            lowConfidenceMatches: results.probableMatches.filter(match => match.bestMatch.score < 40)
        };
        
        fs.writeFileSync('unique_images_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: unique_images_summary.json');
        
        console.log('\n🎉 Analysis complete! Check the JSON files for detailed results.');
        
    } catch (error) {
        console.error('❌ Error during analysis:', error);
    } finally {
        db.close();
    }
}

// Run the analysis
identifyUniqueImages().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
