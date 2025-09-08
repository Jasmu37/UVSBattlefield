const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');

const RENAME_MAPPING = [
  { currentFile: "6pointpromo_1.jpg", newFile: "6pointpromo_1.jpg", cardName: "Approaching Armada" },
  { currentFile: "6pointpromo_(3).jpg", newFile: "6pointpromo_3.jpg", cardName: "Welcome Fighters!" },
  { currentFile: "6pointpromo_(5).jpg", newFile: "6pointpromo_5.jpg", cardName: "Aircraft Carrier Trautman" },
  { currentFile: "6pointpromo_(7).jpg", newFile: "6pointpromo_7.jpg", cardName: "Bernstein Stadium" },
  { currentFile: "6pointpromo_(10).jpg", newFile: "6pointpromo_10.jpg", cardName: "Ominous Relic" },
  { currentFile: "6pointpromo_(11).jpg", newFile: "6pointpromo_11.jpg", cardName: "Stand Off" },
  { currentFile: "6pointpromo_(12).jpg", newFile: "6pointpromo_12.jpg", cardName: "Orochi Power" },
  { currentFile: "6pointpromo_(13).jpg", newFile: "6pointpromo_13.jpg", cardName: "Bastet" },
  { currentFile: "6pointpromo_(14).jpg", newFile: "6pointpromo_14.jpg", cardName: "Rose's Piano" },
  { currentFile: "6pointpromo_(15).jpg", newFile: "6pointpromo_15.jpg", cardName: "Good & Evil" },
  { currentFile: "6pointpromo_(16).jpg", newFile: "6pointpromo_16.jpg", cardName: "Sky Noah" },
  { currentFile: "6pointpromo_9.jpg", newFile: "6pointpromo_17.jpg", cardName: "Holiday Cheer" },
  { currentFile: "6pointpromo_(18).jpg", newFile: "6pointpromo_18.jpg", cardName: "The Time Gate" },
  { currentFile: "6pointpromo_10.jpg", newFile: "6pointpromo_19.jpg", cardName: "Penance" },
  { currentFile: "6pointpromo_34.jpg", newFile: "6pointpromo_20.jpg", cardName: "Uncovered Ruins" },
  { currentFile: "6pointpromo_11.jpg", newFile: "6pointpromo_21.jpg", cardName: "UFS House" },
  { currentFile: "6pointpromo_35.jpg", newFile: "6pointpromo_22.jpg", cardName: "Fructidor" },
  { currentFile: "6pointpromo_13.jpg", newFile: "6pointpromo_26.jpg", cardName: "Smug Satisfaction" },
  { currentFile: "6pointpromo_16.jpg", newFile: "6pointpromo_31.jpg", cardName: "Meddling With Higher Powers" },
  { currentFile: "6pointpromo_43.jpg", newFile: "6pointpromo_38.jpg", cardName: "A Brother's Concern" },
  { currentFile: "6pointpromo_44.jpg", newFile: "6pointpromo_40.jpg", cardName: "Agent Team" },
  { currentFile: "6pointpromo_45.jpg", newFile: "6pointpromo_42.jpg", cardName: "An Unheard Voice" },
  { currentFile: "6pointpromo_46.jpg", newFile: "6pointpromo_44.jpg", cardName: "Bojutsu Arts" },
  { currentFile: "6pointpromo_47.jpg", newFile: "6pointpromo_45.jpg", cardName: "Clandestine Research" },
  { currentFile: "6pointpromo_23.jpg", newFile: "6pointpromo_46.jpg", cardName: "Red Horizon" },
  { currentFile: "6pointpromo_48.jpg", newFile: "6pointpromo_47.jpg", cardName: "Contacting Heidern" },
  { currentFile: "6pointpromo_24.jpg", newFile: "6pointpromo_48.jpg", cardName: "Tides of Vengeance" },
  { currentFile: "6pointpromo_49.jpg", newFile: "6pointpromo_49.jpg", cardName: "Demon of Kyokugenryu" },
  { currentFile: "6pointpromo_50.jpg", newFile: "6pointpromo_50.jpg", cardName: "Discussing the Future" },
  { currentFile: "6pointpromo_51.jpg", newFile: "6pointpromo_51.jpg", cardName: "Escaping Fate" },
  { currentFile: "6pointpromo_52.jpg", newFile: "6pointpromo_52.jpg", cardName: "Forbidden Knowledge" },
  { currentFile: "6pointpromo_53.jpg", newFile: "6pointpromo_53.jpg", cardName: "Going Undercover" },
  { currentFile: "6pointpromo_54.jpg", newFile: "6pointpromo_54.jpg", cardName: "Heidern's Determination" },
  { currentFile: "6pointpromo_55.jpg", newFile: "6pointpromo_55.jpg", cardName: "Orochi Discovery" },
  { currentFile: "6pointpromo_56.jpg", newFile: "6pointpromo_56.jpg", cardName: "Over 65,000!" },
  { currentFile: "6pointpromo_57.jpg", newFile: "6pointpromo_57.jpg", cardName: "Preparing Herself" },
  { currentFile: "6pointpromo_58.jpg", newFile: "6pointpromo_58.jpg", cardName: "Sky Noah Archives" },
  { currentFile: "6pointpromo_59.jpg", newFile: "6pointpromo_59.jpg", cardName: "So Sweetdiculous" },
  { currentFile: "6pointpromo_60.jpg", newFile: "6pointpromo_60.jpg", cardName: "Supporting Teammates" },
  { currentFile: "6pointpromo_61.jpg", newFile: "6pointpromo_61.jpg", cardName: "Surrounded By Fools" },
  { currentFile: "6pointpromo_62.jpg", newFile: "6pointpromo_62.jpg", cardName: "Tengu Assassin" },
  { currentFile: "6pointpromo_63.jpg", newFile: "6pointpromo_63.jpg", cardName: "The One Who Rules Time" },
  { currentFile: "6pointpromo_64.jpg", newFile: "6pointpromo_64.jpg", cardName: "Yata Mirror Restored" },
  { currentFile: "6pointpromo_68.jpg", newFile: "6pointpromo_68.jpg", cardName: "2012 World Championships" },
];

async function executeRename() {
  console.log('🔄 Starting 6 Points Promos image rename...');
  
  for (const mapping of RENAME_MAPPING) {
    const oldPath = path.join(IMAGES_DIR, mapping.currentFile);
    const newPath = path.join(IMAGES_DIR, mapping.newFile);
    
    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newPath);
      console.log(`✅ ${mapping.currentFile} → ${mapping.newFile} ("${mapping.cardName}")`);
    } else {
      console.log(`❌ File not found: ${mapping.currentFile}`);
    }
  }
  
  console.log('🎉 Rename completed!');
}

executeRename().catch(console.error);