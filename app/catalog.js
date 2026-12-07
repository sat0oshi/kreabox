/* KREAWORLD catalog. Original drawings and balancing, editable without rebuilding the engine. */
const ERAS=[
 {name:'Âge de pierre',minutes:0,knowledge:0,pop:0,wood:0,stone:0,gold:0},
 {name:'Âge du bronze',minutes:3,knowledge:75,pop:6,wood:35,stone:25,gold:0},
 {name:'Antiquité',minutes:4,knowledge:180,pop:10,wood:65,stone:60,gold:12},
 {name:'Moyen Âge',minutes:5,knowledge:320,pop:15,wood:95,stone:100,gold:25},
 {name:'Renaissance',minutes:6,knowledge:500,pop:20,wood:120,stone:140,gold:40},
 {name:'Ère industrielle',minutes:8,knowledge:750,pop:25,wood:160,stone:180,gold:65},
 {name:'Ère moderne',minutes:10,knowledge:1050,pop:30,wood:180,stone:220,gold:90},
 {name:'Ère futuriste',minutes:12,knowledge:1450,pop:35,wood:200,stone:260,gold:120}
];
const CULTURES={
 human:{name:'Humains des vallées',style:'Maisons à pans de bois, villes de pierre et verre',wall:'#d4bb94',roof:'#476c9b',accent:'#edc87e',shape:'gable'},
 elf:{name:'Elfes sylvains',style:'Habitats arboricoles, arches végétales et cités-jardins',wall:'#b8cda1',roof:'#3c8769',accent:'#c7f6ac',shape:'leaf'},
 dwarf:{name:'Nains des montagnes',style:'Forts de pierre, forges et tours de cuivre',wall:'#94a1a7',roof:'#785747',accent:'#f4ac57',shape:'fort'},
 orc:{name:'Clans orcs',style:'Huttes, palissades, forteresses à défenses',wall:'#ad956d',roof:'#a44942',accent:'#f4d58b',shape:'spike'},
 sylvan:{name:'Sylvains',style:'Cabanes champignons et terrasses vivantes',wall:'#c0bada',roof:'#aa6fbd',accent:'#e5a7fa',shape:'mushroom'},
 dunefolk:{name:'Nomades du soleil',style:'Tentes, dômes, cours et tours solaires',wall:'#dfc792',roof:'#bf8152',accent:'#ffe2a4',shape:'dome'},
 crystalian:{name:'Peuple cristallin',style:'Sanctuaires facettés et flèches de cristal',wall:'#a1d4df',roof:'#7060b3',accent:'#94ffff',shape:'crystal'},
 drakonid:{name:'Drakéides',style:'Basalte, toits draconiques et citadelles de feu',wall:'#706d81',roof:'#a44444',accent:'#ffb25d',shape:'spike'},
 fenfolk:{name:'Peuple des marais',style:'Pilotis, passerelles et habitats aquatiques',wall:'#a2b6a3',roof:'#5b8b83',accent:'#c9f495',shape:'stilt'},
 automaton:{name:'Automates',style:'Ateliers géométriques et villes technologiques',wall:'#a9b6c6',roof:'#435b72',accent:'#6ce6f1',shape:'tech'}
};
const BIOMES=[
 {id:'meadow',name:'Prairie',icon:'🌱',color:'#63a855',tree:'#41834b',food:1.2,ore:1,base:T_GRASS},
 {id:'forest',name:'Forêt tempérée',icon:'🌳',color:'#397449',tree:'#245536',food:1,ore:1,base:T_FOREST},
 {id:'jungle',name:'Jungle',icon:'🌴',color:'#287857',tree:'#194936',food:1.6,ore:.7,base:T_FOREST},
 {id:'desert',name:'Désert',icon:'🏜️',color:'#d6b97c',tree:'#a9814a',food:.3,ore:1.4,base:T_SAND},
 {id:'savanna',name:'Savane',icon:'🦒',color:'#b0ad5d',tree:'#7b9148',food:1,ore:1,base:T_SAVANNA},
 {id:'tundra',name:'Toundra',icon:'❄️',color:'#b1cbd1',tree:'#678c8d',food:.6,ore:1.3,base:T_SNOW},
 {id:'swamp',name:'Marais',icon:'🐸',color:'#557f67',tree:'#375b46',food:1.3,ore:.6,base:T_GRASS},
 {id:'mushroom',name:'Forêt fongique',icon:'🍄',color:'#81709a',tree:'#c581b5',food:1.4,ore:.8,base:T_FOREST},
 {id:'enchanted',name:'Bosquet enchanté',icon:'✨',color:'#72aaa0',tree:'#89d3bd',food:1.2,ore:.8,base:T_FOREST},
 {id:'crystal',name:'Vallée de cristal',icon:'💎',color:'#7b91b8',tree:'#a7d3ee',food:.5,ore:2,base:T_GRASS},
 {id:'infernal',name:'Terres ardentes',icon:'🔥',color:'#845546',tree:'#bd713e',food:.2,ore:1.8,base:T_WASTELAND},
 {id:'corrupted',name:'Terres maudites',icon:'💀',color:'#695574',tree:'#413750',food:.3,ore:1.2,base:T_WASTELAND},
 {id:'flower',name:'Prairie fleurie',icon:'🌸',color:'#879e69',tree:'#dca2c5',food:1.5,ore:.6,base:T_GRASS},
 {id:'volcanic',name:'Sol volcanique',icon:'🌋',color:'#635961',tree:'#8c6863',food:.4,ore:2,base:T_MOUNTAIN},
 {id:'oasis',name:'Oasis',icon:'🌴',color:'#83ad7c',tree:'#5d9268',food:1.5,ore:.7,base:T_GRASS},
 {id:'celestial',name:'Terre céleste',icon:'🌌',color:'#a095bc',tree:'#ceb8e7',food:1.3,ore:1.3,base:T_GRASS}
];
const NEW_SPECIES=[
 ['rabbit','Lapin','animal','grazer','meadow','#c8b8a2','rabbit',.065,35,2,'🐇'],
 ['deer','Cerf','animal','herd','forest','#bb8b59','deer',.07,85,8,'🦌'],
 ['boar','Sanglier','animal','defender','forest','#7e6651','quad',.05,140,19,'🐗'],
 ['goat','Chèvre','animal','herd','volcanic','#d5c8b2','horn',.055,70,7,'🐐'],
 ['buffalo','Buffle','animal','herd','savanna','#705544','horn',.04,230,26,'🐃'],
 ['rhino','Rhinocéros','animal','defender','savanna','#919694','horn',.043,290,38,'🦏'],
 ['alpaca','Alpaga','animal','herd','meadow','#e0c5ab','deer',.05,90,6,'🦙'],
 ['capybara','Capybara','animal','herd','swamp','#ad8965','quad',.04,75,4,'🦫'],
 ['cat','Chat','animal','scavenger','meadow','#d59f6d','cat',.065,50,7,'🐈'],
 ['dog','Chien','animal','companion','meadow','#ac8265','quad',.065,80,10,'🐕'],
 ['raccoon','Raton laveur','animal','scavenger','forest','#899199','cat',.06,65,8,'🦝'],
 ['monkey','Singe','animal','forager','jungle','#a68c70','monkey',.075,75,9,'🐒'],
 ['hyena','Hyène','predator','pack','savanna','#ba9d66','quad',.065,100,18,'🐾'],
 ['lion','Lion','predator','pack','savanna','#caa461','cat',.075,210,30,'🦁'],
 ['snake','Serpent','predator','ambush','jungle','#6f9b4e','snake',.045,55,14,'🐍'],
 ['scorpion','Scorpion','predator','ambush','desert','#c3a477','insect',.045,60,15,'🦂'],
 ['frog','Grenouille','animal','insectivore','swamp','#83b365','frog',.06,35,4,'🐸'],
 ['crab','Crabe','animal','scavenger','swamp','#cc8a69','crab',.035,45,6,'🦀'],
 ['piranha','Piranha','aquatic','school','swamp','#be7668','fish',.07,55,12,'🐟'],
 ['seal','Phoque','aquatic','school','tundra','#a0b0c2','fish',.065,110,11,'🦭'],
 ['bee','Abeille','insect','pollinator','flower','#dfb64d','insect',.095,12,3,'🐝'],
 ['butterfly','Papillon','insect','pollinator','flower','#bd8edd','butterfly',.055,8,0,'🦋'],
 ['beetle','Scarabée','insect','forager','jungle','#518d7f','insect',.04,25,4,'🪲'],
 ['ostrich','Autruche','animal','herd','savanna','#b9b3a8','bird',.11,105,11,'🪶'],
 ['fairy','Fée','spirit','healer','enchanted','#d1b3ef','fairy',.07,65,5,'🧚'],
 ['druid','Druide','hero','gardener','forest','#72a36c','mage',.04,160,12,'🌿'],
 ['treant','Gardien des bois','spirit','guardian','forest','#8a9f68','golem',.025,350,24,'🌳'],
 ['golem','Golem de cristal','spirit','guardian','crystal','#91d8e6','golem',.025,420,32,'💎'],
 ['phoenix','Phénix','spirit','phoenix','infernal','#f9a553','bird',.09,180,28,'🔥'],
 ['ghost','Spectre','undead','haunt','corrupted','#b3bfd7','ghost',.05,80,16,'👻'],
 ['fire_elemental','Élémentaire de feu','monster','fire','infernal','#f6a05a','ghost',.04,180,25,'🔥'],
 ['ice_elemental','Élémentaire de givre','monster','frost','tundra','#9cd9ec','golem',.035,180,22,'🧊'],
 ['bandit','Pillard','monster','raider','forest','#9a7e72','mage',.05,120,18,'🗡️'],
 ['mushling','Spore vivante','monster','spore','mushroom','#ba8fc7','mushroom',.03,95,12,'🍄'],
 ['scarab_guard','Scarabée géant','monster','guardian','desert','#65a4a0','crab',.035,280,26,'🪲'],
 ['wisp','Esprit lumineux','spirit','healer','celestial','#f2dfa0','ghost',.055,45,0,'🔮']
];
const SPECIES_BEHAVIOR={};
function creatureMatrix(shape){const shapes={
 quad:['...............','..BB......BB...','..BBBBBBBBBB...','.BBBBBBBBBBBB..','.BBBBBBBBBBEB..','BBBBBBBBBBBBB..','..BBBBBBBBB....','..BB..BB..BB...','..BB..BB..BB...'],
 cat:['.........B.B...','........BBBBB..','..BBBBBBBBEBB..','.BBBBBBBBBBBB..','BBBBBBBBBBBB...','B.BBBBBBBBB....','..BB.....BB....','..BB.....BB....'],
 rabbit:['.......B.B....','.......B.B....','.......BBBB...','...BBBBBBEBB..','..BBBBBBBBB...','.BBBBBBBBB....','..BBBBBBB.....','..BB...BBB....'],
 deer:['.......B.B.B...','........BBB....','........BBEBB..','..BBBBBBBBBB...','.BBBBBBBBBB....','..BBBBBBBB.....','..BB....BB.....','..BB....BB.....','..BB....BB.....'],
 horn:['.........G.G...','.......BBBBB...','..BBBBBBBBEBB..','.BBBBBBBBBBBB..','BBBBBBBBBBBB...','..BBBBBBBBB....','..BB....BB.....','..BB....BB.....'],
 fish:['...........B...','....BBBBB.BB...','..BBBBBEBBBB...','.BBBBBBBBBBB...','..BBBBBBBBBB...','....BBBBB.BB...','...........B...'],
 snake:['..........BBB..','.........BBEBB.','...BBBB...BBB..','..BB..BB...BB..','.BB....BBBBBB..','BB......BBBB...'],
 insect:['..W.....W...','...W...W....','..BBGBGBB...','.BBGBGBGEB..','..BBGBGBB...','...B...B....','..B.....B...'],
 butterfly:['WW......WW','WWWW..WWWW','.WWWBWWWW.','...BBB....','.WWWBWWWW.','WWW....WWW'],
 bird:['......BBB.....','.....BBEBG....','..BBBBBBB.....','.BBBBBBBB.....','..BBBBBBB.....','...BBBB.......','....B.B.......','...GG.GG......'],
 frog:['...BB..BB....','...EBBBBE....','..BBBBBBBB...','.BBBBBBBBBB..','BBBBBBBBBBBB.','.BBB....BBB..'],
 crab:['B.........B','BB.......BB','.BBBBBBBBB.','..BEBBBEB..','.BBBBBBBBB.','B..B...B..B'],
 monkey:['....BBBB....','....BEEB....','.....BB.....','...BBBBBB...','..BBBBBBBB..','.B..BBBB..B.','B...BBBB....','BB..B..B....','....B..B....'],
 mage:['.....GG.....','....BBBB....','...BBBBBB...','....BEEB....','.....BB.....','...BBBBBB...','..BBBBBBBB..','.BBBBBBBBBB.','...BBBBBB...','...BBBBBB...','....B..B....'],
 fairy:['W...GG...W','WW..BB..WW','WWWBE BWWW','WWWBBBBWWW','.WWBBBBWW.','...BBBB...','....BB....','...B..B...'],
 golem:['....BBBBB....','...BBEEBBB...','....BBBBB....','..BBBBBBBBB..','.BBBBBBBBBBB.','BBBGBBBGBBBBB','BB.BBBBBBB.BB','...BBBBBBB...','...BBB.BBB...','...BBB.BBB...'],
 ghost:['....BBBB....','...BBBBBB...','..BBBEEBBB..','..BBBBBBBB..','...BBGGBB...','..BBBBBBBB..','.BBBBBBBBBB.','..BB.BB.BB..'],
 mushroom:['....GGGG....','..GGWGGWGG..','.GGGGGGGGGG.','GGWGGGGGWGGG','..BBBBBBBB..','...BEEBB....','...BBBBB....','..BB...BB...']};return shapes[shape]||shapes.quad;}
for(const [id,name,category,behavior,habitat,color,shape,speed,hp,dmg,icon] of NEW_SPECIES){UNIT_ARCHETYPES[id]={name,category,speed,hp,dmg,weapon:'Instinct naturel',matrix:creatureMatrix(shape),palette:{B:color,E:'#182334',G:'#e3c879',W:'#e7e9de'}};SPECIES_BEHAVIOR[id]={behavior,habitat,icon};}
for(const [id,name,color,shape] of [['sylvan','Sylvain','#b29fc5','mushroom'],['dunefolk','Nomade du soleil','#d4b786','mage'],['crystalian','Cristallin','#94ccd9','golem'],['drakonid','Drakéide','#b37366','golem'],['fenfolk','Habitant des marais','#84a699','frog'],['automaton','Automate','#a6b6c9','golem']]){UNIT_ARCHETYPES[id]={name,category:'civ',hp:130,dmg:15,speed:.048,weapon:'Outil du clan',matrix:creatureMatrix(shape),palette:{B:color,E:'#172135',G:CULTURES[id].accent,W:'#ebe5d5'}};}
for(const [ids,behavior,habitat] of [[['sheep','cow'],'herd','meadow'],[['chicken'],'forager','meadow'],[['penguin'],'herd','tundra'],[['turtle'],'grazer','swamp'],[['wolf'],'pack','forest'],[['fox'],'hunter','forest'],[['bear'],'defender','forest'],[['crocodile'],'ambush','swamp'],[['unicorn'],'healer','enchanted']])for(const id of ids)SPECIES_BEHAVIOR[id]={behavior,habitat,icon:'🐾'};
const BUILDING_KINDS={library:{name:'Bibliothèque',icon:'📚',era:2,desc:'Accélère les connaissances.'},market:{name:'Marché',icon:'⚖️',era:1,desc:'Transforme une petite part de nourriture en or.'},workshop:{name:'Atelier',icon:'⚒️',era:1,desc:'Produit des matériaux et accélère les chantiers.'},barracks:{name:'Caserne',icon:'🛡️',era:3,desc:'Entraîne les défenseurs du village.'},hospital:{name:'Hôpital',icon:'⚕️',era:5,desc:'Soigne les habitants proches.'},reactor:{name:'Centrale',icon:'⚡',era:5,desc:'Produit l’énergie des villes modernes.'},observatory:{name:'Observatoire',icon:'🔭',era:4,desc:'Accélère la recherche et annonce les menaces.'},port:{name:'Comptoir',icon:'⚓',era:2,desc:'Favorise les échanges entre villages en paix.'}};
const EXTRA_TRAITS=[
 ['swift','Rapide','💨','Vitesse +35 %.','speedBonus',.018],['slow','Lent','🐌','Vitesse réduite.','speedBonus',-.012],['strong','Fort','💪','Dégâts +12.','dmgBonus',12],['tough','Robuste','🛡️','Vie +80.','hpBonus',80],['frail','Fragile','🍂','Vie -25.','hpBonus',-25],['tiny','Minuscule','🐜','Petit gabarit, vitesse accrue.','speedBonus',.008],['peaceful','Pacifique','🕊️','Préfère fuir les conflits.'],['brave','Courageux','⚔️','Résiste à la peur et défend son clan.'],['fearful','Craintif','😨','S’éloigne rapidement des menaces.'],['devout','Dévot','🙏','Prie régulièrement KARIM.'],['industrious','Travailleur','🔨','Avance deux fois plus vite sur les chantiers.'],['wise','Sage','📚','Étudie plus efficacement.'],['fertile','Fécond','🌱','Favorise les naissances du village.'],['fireproof','Ignifugé','🔥','Résiste au feu et à la lave.'],['venomous','Venimeux','🐍','Les coups empoisonnent temporairement.'],['armored','Cuirassé','🪨','Réduit les dégâts reçus de 35 %.'],['nocturnal','Nocturne','🌙','Chasse de préférence la nuit.'],['healer','Guérisseur','💚','Soigne les voisins alliés.'],['loner','Solitaire','🏕️','Explore seul au lieu de suivre son clan.'],['charismatic','Charismatique','🤝','Renforce le moral du clan.'],['longlived','Longue vie','⌛','Vieillissement ralenti.']
];
for(const [id,name,icon,desc,stat,value] of EXTRA_TRAITS){const d={id,name,icon,desc,bg:'#1c2936',border:'#8396a7'};if(stat)d[stat]=value;TRAITS_CATALOG.push(d);}
const WORLD_VERSION='1.0.0';
