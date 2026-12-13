// LANTERN TIDE — original dusk-pier fishing. All names, species and art are invented for this game.
export const VIEW = { w: 1280, h: 720, waterY: 392 };
export const SPECIES = [
  { id:'minnow', name:'Ember Minnow', rarity:'Common', kg:[0.2,0.8], coins:6, strength:0.55, depth:0.25, body:'#f2a65a', belly:'#ffe3b3', fin:'#c96f2e', spots:'#fff2cf', pattern:'stripe', hour:[6,20] },
  { id:'perch', name:'Copper Perch', rarity:'Common', kg:[0.5,1.6], coins:11, strength:0.8, depth:0.38, body:'#d97b4f', belly:'#f7cf9f', fin:'#8f4a2d', spots:'#5d3320', pattern:'bars', hour:[6,19] },
  { id:'darter', name:'Glass Darter', rarity:'Common', kg:[0.3,1.1], coins:14, strength:0.95, depth:0.3, body:'#7fd1c0', belly:'#e6fff6', fin:'#2e8f83', spots:'#ffffff', pattern:'dots', hour:[7,18] },
  { id:'bream', name:'Moon Bream', rarity:'Uncommon', kg:[1.0,2.8], coins:24, strength:1.15, depth:0.55, body:'#a9b7e8', belly:'#eef1ff', fin:'#5d6fb8', spots:'#ffffff', pattern:'crescent', hour:[16,22] },
  { id:'koi', name:'Lantern Koi', rarity:'Uncommon', kg:[1.2,3.4], coins:36, strength:1.3, depth:0.45, body:'#ffcf5c', belly:'#fff3c4', fin:'#e07b39', spots:'#e4572e', pattern:'blotch', hour:[15,21] },
  { id:'eel', name:'Velvet Eel', rarity:'Rare', kg:[1.5,4.2], coins:52, strength:1.55, depth:0.78, body:'#5b4b8a', belly:'#b8a9e8', fin:'#342a5e', spots:'#ffd166', pattern:'long', hour:[18,22] },
  { id:'ray', name:'Paper Ray', rarity:'Rare', kg:[2.0,5.5], coins:68, strength:1.7, depth:0.66, body:'#e8dcc8', belly:'#fffaf0', fin:'#b8a888', spots:'#8a7a5c', pattern:'ray', hour:[8,17] },
  { id:'sword', name:'Dusk Marlin', rarity:'Epic', kg:[4.0,9.5], coins:120, strength:2.15, depth:0.5, body:'#3a6ea5', belly:'#cfe8ff', fin:'#1d3f66', spots:'#ffd166', pattern:'sword', hour:[16,20] },
  { id:'ghost', name:'Ghost Lanternfish', rarity:'Epic', kg:[1.8,4.8], coins:145, strength:1.9, depth:0.86, body:'#9ff5e0', belly:'#eafffb', fin:'#37b8a2', spots:'#ffffff', pattern:'glow', hour:[19,22] },
  { id:'aurora', name:'Aurora Leviathan', rarity:'Legendary', kg:[8.0,16.0], coins:320, strength:2.7, depth:0.72, body:'#7b5ea7', belly:'#d8c8ff', fin:'#37d99a', spots:'#ffd166', pattern:'aurora', hour:[19,22] },
];
export const RARITY_COLOR = { Common:'#cfd8dc', Uncommon:'#7ee2a0', Rare:'#5cc8ff', Epic:'#c792ff', Legendary:'#ffd166' };
export const UPGRADES = [
  { id:'rod', name:'Bamboo Rod → Carbon Rod', desc:'Reel 18% faster per level', base:60 },
  { id:'line', name:'Silk Line → Braided Line', desc:'Tension limit +14 per level', base:55 },
  { id:'bait', name:'Glow Bait', desc:'Rare fish bite much sooner', base:70 },
  { id:'lantern', name:'Harbour Lantern', desc:'Night fish appear earlier', base:80 },
];
export const WEATHERS = ['Calm gold', 'Soft breeze', 'Silver drizzle', 'Warm mist'];
export const QUESTS = [
  { text:'Earn 180 coins today', kind:'coins', goal:180 },
  { text:'Land 6 fish today', kind:'fish', goal:6 },
  { text:'Land a Rare or better fish', kind:'rare', goal:1 },
];
