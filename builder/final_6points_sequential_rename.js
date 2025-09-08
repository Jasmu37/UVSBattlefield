const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');

// Definitive mapping: [current_filename, target_filename, card_name]
const RENAME_MAPPING = [
    ['6pointpromo_1.jpg', '6pointpromo_1.jpg', 'Approaching Armada'],
    ['6pointpromo_2.jpg', '6pointpromo_2.jpg', '··Nehtali··'],
    ['6pointpromo_(3).jpg', '6pointpromo_3.jpg', 'Welcome Fighters!'],
    ['6pointpromo_hm.jpg', '6pointpromo_4.jpg', '·Joe Hill·'],
    ['6pointpromo_(5).jpg', '6pointpromo_5.jpg', 'Aircraft Carrier Trautman'],
    ['6pointpromo_(6).jpg', '6pointpromo_6.jpg', '·Kirk Polka·'],
    ['6pointpromo_(7).jpg', '6pointpromo_7.jpg', 'Bernstein Stadium'],
    ['6pointpromo_(8).jpg', '6pointpromo_8.jpg', '·Mike Lowe·'],
    ['6pointpromo_(9).jpg', '6pointpromo_9.jpg', '·Paul Bittner·'],
    ['6pointpromo_(10).jpg', '6pointpromo_10.jpg', 'Ominous Relic'],
    ['6pointpromo_(11).jpg', '6pointpromo_11.jpg', 'Stand Off'],
    ['6pointpromo_(12).jpg', '6pointpromo_12.jpg', 'Orochi Power'],
    ['6pointpromo_(13).jpg', '6pointpromo_13.jpg', 'Bastet'],
    ['6pointpromo_(14).jpg', '6pointpromo_14.jpg', 'Rose\'s Piano'],
    ['6pointpromo_(15).jpg', '6pointpromo_15.jpg', 'Good & Evil'],
    ['6pointpromo_(16).jpg', '6pointpromo_16.jpg', 'Sky Noah'],
    ['6pointpromo_9.jpg', '6pointpromo_17.jpg', 'Holiday Cheer'],
    ['6pointpromo_(18).jpg', '6pointpromo_18.jpg', 'The Time Gate'],
    ['6pointpromo_10.jpg', '6pointpromo_19.jpg', 'Penance'],
    ['6pointpromo_34.jpg', '6pointpromo_20.jpg', 'Uncovered Ruins'],
    ['6pointpromo_11.jpg', '6pointpromo_21.jpg', 'UFS House'],
    ['6pointpromo_35.jpg', '6pointpromo_22.jpg', 'Fructidor'],
    ['6pointpromo_36.jpg', '6pointpromo_23.jpg', 'Galactica Phantom··'],
    ['6pointpromo_12.jpg', '6pointpromo_24.jpg', 'When the Moon Comes Over the Mountain…'],
    ['6pointpromo_37.jpg', '6pointpromo_25.jpg', '··Clark··'],
    ['6pointpromo_13.jpg', '6pointpromo_26.jpg', 'Smug Satisfaction'],
    ['6pointpromo_38.jpg', '6pointpromo_27.jpg', '··Mature··'],
    ['6pointpromo_14.jpg', '6pointpromo_28.jpg', '··Vespera··'],
    ['6pointpromo_39.jpg', '6pointpromo_29.jpg', '·Mr. Karate·'],
    ['6pointpromo_15.jpg', '6pointpromo_30.jpg', '·Roy·'],
    ['6pointpromo_16.jpg', '6pointpromo_31.jpg', 'Meddling With Higher Powers'],
    ['6pointpromo_40.jpg', '6pointpromo_32.jpg', '··Saiki··'],
    ['6pointpromo_17.jpg', '6pointpromo_33.jpg', '·Temujin·'],
    ['6pointpromo_41.jpg', '6pointpromo_34.jpg', '··Shen··'],
    ['6pointpromo_42.jpg', '6pointpromo_35.jpg', '··Vice··'],
    ['6pointpromo_18.jpg', '6pointpromo_36.jpg', '·Yi Shan·'],
    ['6pointpromo_19.jpg', '6pointpromo_37.jpg', '·Zhao Daiyu·'],
    ['6pointpromo_43.jpg', '6pointpromo_38.jpg', 'A Brother\'s Concern'],
    ['6pointpromo_20.jpg', '6pointpromo_39.jpg', '·Sasha·'],
    ['6pointpromo_44.jpg', '6pointpromo_40.jpg', 'Agent Team'],
    ['6pointpromo_21.jpg', '6pointpromo_41.jpg', '·Zi Mei·'],
    ['6pointpromo_45.jpg', '6pointpromo_42.jpg', 'An Unheard Voice'],
    ['6pointpromo_22.jpg', '6pointpromo_43.jpg', '·Truong·'],
    ['6pointpromo_46.jpg', '6pointpromo_44.jpg', 'Bojutsu Arts'],
    ['6pointpromo_47.jpg', '6pointpromo_45.jpg', 'Clandestine Research'],
    ['6pointpromo_23.jpg', '6pointpromo_46.jpg', 'Red Horizon'],
    ['6pointpromo_48.jpg', '6pointpromo_47.jpg', 'Contacting Heidern'],
    ['6pointpromo_24.jpg', '6pointpromo_48.jpg', 'Tides of Vengeance'],
    ['6pointpromo_49.jpg', '6pointpromo_49.jpg', 'Demon of Kyokugenryu'],
    ['6pointpromo_50.jpg', '6pointpromo_50.jpg', 'Discussing the Future'],
    ['6pointpromo_51.jpg', '6pointpromo_51.jpg', 'Escaping Fate'],
    ['6pointpromo_52.jpg', '6pointpromo_52.jpg', 'Forbidden Knowledge'],
    ['6pointpromo_53.jpg', '6pointpromo_53.jpg', 'Going Undercover'],
    ['6pointpromo_54.jpg', '6pointpromo_54.jpg', 'Heidern\'s Determination'],
    ['6pointpromo_55.jpg', '6pointpromo_55.jpg', 'Orochi Discovery'],
    ['6pointpromo_56.jpg', '6pointpromo_56.jpg', 'Over 65,000!'],
    ['6pointpromo_57.jpg', '6pointpromo_57.jpg', 'Preparing Herself'],
    ['6pointpromo_58.jpg', '6pointpromo_58.jpg', 'Sky Noah Archives'],
    ['6pointpromo_59.jpg', '6pointpromo_59.jpg', 'So Sweetdiculous'],
    ['6pointpromo_60.jpg', '6pointpromo_60.jpg', 'Supporting Teammates'],
    ['6pointpromo_61.jpg', '6pointpromo_61.jpg', 'Surrounded By Fools'],
    ['6pointpromo_62.jpg', '6pointpromo_62.jpg', 'Tengu Assassin'],
    ['6pointpromo_63.jpg', '6pointpromo_63.jpg', 'The One Who Rules Time'],
    ['6pointpromo_64.jpg', '6pointpromo_64.jpg', 'Yata Mirror Restored'],
    ['6pointpromo_65.jpg', '6pointpromo_65.jpg', '···Iori···'],
    ['6pointpromo_66.jpg', '6pointpromo_66.jpg', '···Kyo···'],
    ['6pointpromo_67.jpg', '6pointpromo_67.jpg', '···Mai···'],
    ['6pointpromo_68.jpg', '6pointpromo_68.jpg', '2012 World Championships'],
    ['6pointpromo_69.jpg', '6pointpromo_69.jpg', '·Kyo·'],
    ['6pointpromo_70.jpg', '6pointpromo_70.jpg', '·Mai·'],
    ['6pointpromo_71.jpg', '6pointpromo_71.jpg', '·Terry·'],
    ['6pointpromo_72.jpg', '6pointpromo_72.jpg', '··Andrew Olexa··']
];

async function executeSequentialRename() {
    console.log('🚀 Final 6 Points Promos Sequential Rename');
    console.log('==========================================');
    console.log(`Processing ${RENAME_MAPPING.length} files in ${IMAGES_DIR}\n`);
    
    let renamedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    // To handle conflicts, we'll do this in two passes:
    // Pass 1: Rename files that need to be renamed to temporary names
    // Pass 2: Rename temporary files to final names
    
    const tempMappings = [];
    
    for (let i = 0; i < RENAME_MAPPING.length; i++) {
        const [currentName, targetName, cardName] = RENAME_MAPPING[i];
        const currentPath = path.join(IMAGES_DIR, currentName);
        const targetPath = path.join(IMAGES_DIR, targetName);
        
        // Skip if already correctly named
        if (currentName === targetName) {
            console.log(`   ✅ ${i + 1}. "${cardName}" - Already correctly named: ${targetName}`);
            skippedCount++;
            continue;
        }
        
        // Check if source file exists
        if (!fs.existsSync(currentPath)) {
            console.log(`   ❌ ${i + 1}. "${cardName}" - Source file not found: ${currentName}`);
            errorCount++;
            continue;
        }
        
        // Use temporary name to avoid conflicts
        const tempName = `temp_${i + 1}_${targetName}`;
        const tempPath = path.join(IMAGES_DIR, tempName);
        
        try {
            // Rename to temporary name first
            fs.renameSync(currentPath, tempPath);
            tempMappings.push([tempPath, targetPath, cardName, i + 1]);
            console.log(`   🔄 ${i + 1}. "${cardName}" - ${currentName} → temp → ${targetName}`);
        } catch (error) {
            console.log(`   ❌ ${i + 1}. "${cardName}" - Error: ${error.message}`);
            errorCount++;
        }
    }
    
    // Pass 2: Rename all temporary files to their final names
    console.log('\n🔄 Pass 2: Finalizing renames...\n');
    
    for (const [tempPath, targetPath, cardName, index] of tempMappings) {
        try {
            fs.renameSync(tempPath, targetPath);
            console.log(`   ✅ ${index}. "${cardName}" - Finalized to ${path.basename(targetPath)}`);
            renamedCount++;
        } catch (error) {
            console.log(`   ❌ ${index}. "${cardName}" - Final rename error: ${error.message}`);
            errorCount++;
        }
    }
    
    console.log('\n📊 Final Summary:');
    console.log(`   ✅ Successfully renamed: ${renamedCount} files`);
    console.log(`   ⏭️  Already correct: ${skippedCount} files`);
    console.log(`   ❌ Errors: ${errorCount} files`);
    console.log(`   📁 Total processed: ${renamedCount + skippedCount + errorCount}/${RENAME_MAPPING.length}`);
    
    if (renamedCount + skippedCount === RENAME_MAPPING.length) {
        console.log('\n🎉 SUCCESS! All 6 Points Promos images are now sequentially named 1-72!');
    } else {
        console.log('\n⚠️  Some files could not be processed. Check the errors above.');
    }
}

executeSequentialRename().catch(console.error);

