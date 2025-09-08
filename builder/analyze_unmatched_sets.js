const fs = require('fs');

console.log('🔍 Analyzing Unmatched Sets');
console.log('=' .repeat(50));

async function analyzeUnmatchedSets() {
    // Read the final definitive results
    const resultsData = JSON.parse(fs.readFileSync('final_definitive_results.json', 'utf8'));
    
    console.log(`📋 Total unmatched files: ${resultsData.results.unmatched.length}`);
    
    // Extract set codes from unmatched files
    const setCodeCounts = new Map();
    const setCodeExamples = new Map();
    
    resultsData.results.unmatched.forEach(file => {
        if (file.parsed && file.parsed.setCode) {
            const setCode = file.parsed.setCode;
            
            if (!setCodeCounts.has(setCode)) {
                setCodeCounts.set(setCode, 0);
                setCodeExamples.set(setCode, []);
            }
            
            setCodeCounts.set(setCode, setCodeCounts.get(setCode) + 1);
            
            if (setCodeExamples.get(setCode).length < 3) {
                setCodeExamples.get(setCode).push(file.filename);
            }
        }
    });
    
    // Sort by count (most frequent first)
    const sortedSetCodes = Array.from(setCodeCounts.entries())
        .sort((a, b) => b[1] - a[1]);
    
    console.log('\n📊 Set Codes by Frequency (Top 20):');
    console.log('=' .repeat(50));
    
    sortedSetCodes.slice(0, 20).forEach(([setCode, count]) => {
        const examples = setCodeExamples.get(setCode);
        console.log(`${setCode.padEnd(20)}: ${count.toString().padStart(4)} files`);
        console.log(`  Examples: ${examples.join(', ')}`);
    });
    
    // Show total files covered by top set codes
    const topSetCodes = sortedSetCodes.slice(0, 20);
    const totalTopFiles = topSetCodes.reduce((sum, [_, count]) => sum + count, 0);
    
    console.log(`\n📈 Top 20 set codes cover ${totalTopFiles} files (${((totalTopFiles / resultsData.results.unmatched.length) * 100).toFixed(1)}% of unmatched)`);
    
    // Show all set codes for manual translation
    console.log('\n📝 All Set Codes for Manual Translation:');
    console.log('=' .repeat(50));
    
    sortedSetCodes.forEach(([setCode, count]) => {
        console.log(`'${setCode}': 'NEEDS_TRANSLATION', // ${count} files`);
    });
    
    // Show some specific examples of unmatched files
    console.log('\n🔍 Sample Unmatched Files:');
    console.log('=' .repeat(50));
    
    resultsData.results.unmatched.slice(0, 20).forEach(file => {
        if (file.parsed) {
            console.log(`${file.filename} → Set: ${file.parsed.setCode}, Number: ${file.parsed.cardNumber}`);
        } else {
            console.log(`${file.filename} → ${file.reason}`);
        }
    });
}

analyzeUnmatchedSets().catch(error => {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
});
