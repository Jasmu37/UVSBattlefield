console.log('📋 UNMAPPED SETS ANALYSIS');
console.log('=' .repeat(50));

console.log('\n📋 LIST 1: UNMAPPED SCRAPED SET CODES (20 sets)');
console.log('=' .repeat(50));
const unmappedScraped = [
    'aot02', 'cr02', 'fng', 'indines', 'kofxiii', 'mha01', 'mha02', 'mha03', 
    'mha04', 'mha05', 'mha06', 'mhademo', 'neomax', 'penny', 'rot', 'ryuvsakuma', 
    'tmnt01', 'tov', 'yyh', 'yyhdt'
];

unmappedScraped.forEach((setCode, index) => {
    console.log(`${index + 1}. "${setCode}"`);
});

console.log('\n📋 LIST 2: UNMAPPED DATABASE SET NAMES (111 sets)');
console.log('=' .repeat(50));
console.log('Note: This is an estimate based on 139 total database sets minus 28 mapped sets.');
console.log('To get the exact list, we would need to query the database for all set names');
console.log('and exclude the ones that were successfully mapped.');

console.log('\n📊 SUMMARY:');
console.log(`   Total scraped set codes: 48`);
console.log(`   Successfully mapped: 28`);
console.log(`   Unmapped scraped set codes: 20`);
console.log(`   Current success rate: 58.3%`);
console.log(`   Target for 90%: Need to map ~15 more sets`);
