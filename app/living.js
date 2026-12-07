/* KREAWORLD 1.1: finite ecology, purposeful conflict and persistent world stories.
   Simulation time only; no network or generated code. State is seeded and saved. */
const LIVING_VERSION=1;
const WILD_CATEGORIES=new Set(['animal','predator','aquatic','insect']);
let living,forage,warPlans=new Map(),navFields=new Map();
function resetLiving(){
 living={version:1,intensity:1,nextEvent:tickCount+1800,stories:[],sites:[],grudges:{},truces:{},wars:[],stats:{births:0,oldAge:0,starvation:0,hunts:0,battles:0,refugees:0,inventions:0},demo:false};
 forage=new Float32Array(GRID_W*GRID_H).fill(16);warPlans.clear();navFields.clear();
}
resetLiving();
const isWild=u=>WILD_CATEGORIES.has(u.category);
const tileAt=(x,y)=>kwClamp(Math.floor(y),0,GRID_H-1)*GRID_W+kwClamp(Math.floor(x),0,GRID_W-1);
const livingPick=a=>a.length?a[Math.floor(worldRandom()*a.length)]:null;
function tellWorld(title,text,x=null,y=null){
 living.stories.unshift({title,text,tick:tickCount,x,y});living.stories=living.stories.slice(0,80);
 logChronicle('✧ '+title+' : '+text,'text-amber-300');
 if(typeof refreshLivingPanel==='function')refreshLivingPanel();
}
function ensureEcology(u){
 if(!isWild(u))return;
 ensureIdentity(u);
 u.wild??={hunger:75,energy:90,homeX:u.x,homeY:u.y,lastBirth:tickCount,decisionAt:0,target:null};
 const w=u.wild;
 if(w.bornAt==null){
  const minutes=u.category==='insect'?3:['rabbit','chicken','frog'].includes(u.type)?6:['turtle','bear'].includes(u.type)?18:11;
  w.lifespan=Math.floor(minutes*1800*(.8+worldRandom()*.4));
  w.bornAt=u.age===0?tickCount:tickCount-Math.floor(w.lifespan*(.15+worldRandom()*.25));
  w.matureAt=w.bornAt+(u.category==='insect'?600:1800);
  w.sex=worldRandom()<.5?'F':'M';w.nextBirth=tickCount+1800+Math.floor(worldRandom()*1800);
  w.diseaseUntil=0;w.deathCause=null;
 }
}
const livingSpawn=spawnUnit;
spawnUnit=function(x,y,type){const u=livingSpawn(x,y,type);if(u){ensureEcology(u);if(u.category==='civ'){u.brain??={decision:'Observer',reason:'Comprendre le monde',since:tickCount};u.morale??=75;}}return u;};
const livingGenerate=generateWorld;
generateWorld=function(preset,seed){livingGenerate(preset,seed);resetLiving();worldLaws.diplomacy=true;for(const u of units)ensureEcology(u);};

// Shared resource fields are consumed by animals. A crowded tile cannot feed everyone.
function updateEcology(){
 const winter=worldWeather.season===3,drought=worldWeather.droughtUntil>tickCount;
 for(let i=0;i<forage.length;i++){
  const t=terrain[i],bio=BIOMES[biomeMap[i]]||BIOMES[0];
  const fertile=t<=1?6:[T_LAVA,T_WASTELAND,T_MOUNTAIN,T_SNOW_PEAK].includes(t)?0:bio.food*18;
  const cap=fertile*(winter?.45:1)*(drought?.3:1);
  if(fireTimer[i])forage[i]=0;else forage[i]=Math.max(0,Math.min(cap,forage[i]+cap*.025));
 }
}
function wildThreat(u,n){return n!==u&&n.hp>0&&n.type!==u.type&&(n.lastVictimId===u.id&&tickCount-(n.lastAttackAt||0)<180||['monster','undead'].includes(n.category)||n.traits.has('madness')||(n.category==='predator'&&(!n.wild||n.wild.hunger<72)));}
function wildAI(u){
 ensureEcology(u);const w=u.wild,r=SPECIES_BEHAVIOR[u.type]||{behavior:u.category==='predator'?'hunter':'grazer',habitat:'meadow'};
 u.cooldown=Math.max(0,u.cooldown-1);const i=tileAt(u.x,u.y),food=forage[i];
 if(tickCount%30===0){
  if(worldLaws.hungerAge){
   w.hunger=Math.max(0,w.hunger-(u.category==='predator'?.55:.8));
   if(!u.traits.has('immortal')&&tickCount-w.bornAt>w.lifespan){w.deathCause='Vieillesse';u.hp=0;return;}
   if(w.hunger<8){u.hp-=Math.max(1,u.maxHp*.035);w.deathCause='Famine';}
  }
  if(!canEnter(u,u.x,u.y))u.hp-=u.maxHp*.015;
  if((terrain[i]===T_LAVA||fireTimer[i])&&!u.traits.has('fireproof'))u.hp-=8;
  if(u.poisonUntil>tickCount)u.hp-=2;
  if(w.diseaseUntil>tickCount){u.hp-=Math.max(1,u.maxHp*.012);w.hunger=Math.max(0,w.hunger-.3);w.deathCause='Maladie';}
  w.energy=Math.max(0,w.energy-.3);
 }
 if(u.hp<=0)return;
 const nearby=[...spatial.query(u.x,u.y,9)],threats=nearby.filter(n=>wildThreat(u,n));
 const hunter=u.category==='predator'||r.behavior==='insectivore'||u.type==='piranha';
 if(threats.length&&!hunter&&!['defender'].includes(r.behavior)){
  const n=threats.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  u.task='Fuit pour survivre';w.target=null;const a=Math.atan2(u.y-n.y,u.x-n.x);moveTowards(u,u.x+Math.cos(a)*9,u.y+Math.sin(a)*9);return;
 }
 if((hunter&&w.hunger<72)||(r.behavior==='defender'&&threats.length)){
  let prey=w.target&&units.find(n=>n.id===w.target&&n.hp>0&&Math.hypot(n.x-u.x,n.y-u.y)<18);
  if(!prey&&tickCount>=w.decisionAt){
   w.decisionAt=tickCount+30;
   prey=nearby.filter(n=>n!==u&&n.type!==u.type&&n.type!=='karim'&&(r.behavior==='defender'?threats.includes(n):r.behavior==='insectivore'?n.category==='insect':isWild(n)&&n.category!=='predator'&&n.maxHp<u.maxHp*2.5)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
   w.target=prey?.id||null;
   const pack=packs.find(p=>p.id===u.packId);if(pack&&prey){pack.target=prey.id;for(const n of nearby)if(n.packId===u.packId&&n.wild&&n.wild.hunger<85)n.wild.target=prey.id;}
  }
  if(prey){
   u.task=u.packId?'Traque avec sa meute':'Chasse pour manger';
   if(Math.hypot(prey.x-u.x,prey.y-u.y)<1.45){if(!u.cooldown){performHit(u,prey);u.cooldown=30;if(prey.hp<=0){w.hunger=100;kwStats.hunts++;living.stats.hunts++;w.target=null;for(const n of nearby)if(n.packId&&n.packId===u.packId&&n.wild)n.wild.hunger=Math.min(100,n.wild.hunger+35);}}}
   else {const speed=u.speed;u.speed*=1.25;moveTowards(u,prey.x,prey.y);u.speed=speed;}return;
  }
 }
 if((w.energy<18||w.resting)&&!threats.length){w.resting=true;u.task='Dort à l’abri';w.energy=Math.min(100,w.energy+.18);if(w.energy>85){w.resting=false;w.decisionAt=0;}return;}
 if(!hunter&&w.hunger<95&&food>1&&tickCount%30===0){
  const bite=Math.min(forage[i],3.5);forage[i]-=bite;w.hunger=Math.min(100,w.hunger+bite*2);u.task='Broute les réserves du sol';
  if(r.behavior==='pollinator'&&worldRandom()<.05&&terrain[i]===T_GRASS){props[i]=PROP_BERRY;drawTileToBuffer(Math.floor(u.x),Math.floor(u.y));}
 }
 if(tickCount>=w.decisionAt){
  w.decisionAt=tickCount+90;let best=null;
  const density=nearby.filter(n=>isWild(n)).length;
  for(let j=0;j<14;j++){
   const radius=density>9||food<2?30:14,x=kwClamp(u.x+(worldRandom()-.5)*radius,1,GRID_W-2),y=kwClamp(u.y+(worldRandom()-.5)*radius,1,GRID_H-2);
   if(!canEnter(u,x,y))continue;
   const score=forage[tileAt(x,y)]*.6+(biomeAt(x,y).id===r.habitat?4:0)+worldRandom()*3;
   if(!best||score>best.score)best={x,y,score};
  }
  const pack=packs.find(p=>p.id===u.packId),leader=pack&&units.find(n=>n.id===pack.leader&&n.hp>0);
  if(pack&&!leader)pack.leader=u.id;
  if(leader&&leader!==u&&Math.hypot(leader.x-u.x,leader.y-u.y)>6&&density<10){u.targetX=leader.x;u.targetY=leader.y;}
  else if(best){u.targetX=best.x;u.targetY=best.y;}
  u.task=food<2||density>9?'Migre vers une zone nourricière':hunter?'Cherche une piste':'Explore et se nourrit';
  if(density>18&&worldRandom()<.03)w.diseaseUntil=tickCount+1200;
 }
 moveTowards(u,u.targetX,u.targetY);
 // A pair produces one juvenile, not one clone per adult. Both parents get a cooldown.
 if(worldLaws.expansion&&tickCount%60===0&&w.sex==='F'&&tickCount>w.matureAt&&tickCount>w.nextBirth&&w.hunger>82&&w.energy>55&&w.diseaseUntil<=tickCount){
  const same=nearby.filter(n=>n.type===u.type&&n.hp>0),mate=same.find(n=>n!==u&&n.wild?.sex==='M'&&tickCount>n.wild.matureAt&&tickCount>n.wild.nextBirth&&n.wild.hunger>65);
  if(mate&&same.length<7&&food>8&&units.length<MAX_UNITS){
   w.nextBirth=mate.wild.nextBirth=tickCount+5400+Math.floor(worldRandom()*1800);w.hunger-=25;mate.wild.hunger-=15;
   const child=spawnUnit(u.x,u.y,u.type);if(child){child.age=0;child.wild.bornAt=tickCount;child.wild.matureAt=tickCount+1800;child.wild.nextBirth=tickCount+5400;child.packId=u.packId;child.parentId=u.id;living.stats.births++;}
  }
 }
}
wildlifeAI=wildAI;

// Goal routing uses shared land flow fields, rather than repeatedly walking into a lake.
function landField(tx,ty){
 const x=kwClamp(Math.floor(tx),1,GRID_W-2),y=kwClamp(Math.floor(ty),1,GRID_H-2),key=x+','+y;
 const cached=navFields.get(key);if(cached&&tickCount-cached.tick<300)return cached.dist;
 const dist=new Int16Array(GRID_W*GRID_H).fill(-1),queue=new Int32Array(dist.length);let head=0,tail=0;
 for(let yy=y-2;yy<=y+2;yy++)for(let xx=x-2;xx<=x+2;xx++)if(xx>0&&yy>0&&xx<GRID_W-1&&yy<GRID_H-1&&walkable(xx,yy)){const i=yy*GRID_W+xx;dist[i]=0;queue[tail++]=i;}
 while(head<tail){const i=queue[head++],cx=i%GRID_W,cy=Math.floor(i/GRID_W);for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=cx+dx,ny=cy+dy,j=ny*GRID_W+nx;if(nx<1||ny<1||nx>=GRID_W-1||ny>=GRID_H-1||dist[j]>=0||!walkable(nx,ny))continue;dist[j]=dist[i]+1;queue[tail++]=j;}}
 if(navFields.size>32)navFields.delete(navFields.keys().next().value);navFields.set(key,{tick:tickCount,dist});return dist;
}
function navigate(u,tx,ty){
 if(Math.hypot(tx-u.x,ty-u.y)<3){moveTowards(u,tx,ty);return;}
 const dist=landField(tx,ty),i=tileAt(u.x,u.y),d=dist[i];
 if(d<0){
  const v=villages.find(v=>v.id===u.villageId),era=v?ensureEra(v).era:0;
  if(era>=1){const a=Math.atan2(ty-u.y,tx-u.x),s=u.speed*.85;u.x=kwClamp(u.x+Math.cos(a)*s,1,GRID_W-2);u.y=kwClamp(u.y+Math.sin(a)*s,1,GRID_H-2);u.embarked=terrain[tileAt(u.x,u.y)]<=1;u.moving=true;u.facing=Math.cos(a)>0?1:-1;return;}
  u.task='Attend un passage terrestre';return;
 }
 u.embarked=false;let best=i;
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]){const x=Math.floor(u.x)+dx,y=Math.floor(u.y)+dy,j=y*GRID_W+x;if(x<1||y<1||x>=GRID_W-1||y>=GRID_H-1||dist[j]<0||dist[j]>=dist[best])continue;if(dx&&dy&&(!walkable(x,Math.floor(u.y))||!walkable(Math.floor(u.x),y)))continue;best=j;}
 if(best!==i)moveTowards(u,best%GRID_W+.5,Math.floor(best/GRID_W)+.5);else moveTowards(u,tx,ty);
}
function warKey(a,b){return Math.min(a,b)+':'+Math.max(a,b);}
function startWar(a,b,reason){
 if(!a?.alive||!b?.alive||a.id===b.id||a.atWarWith.has(b.id))return false;
 a.atWarWith.add(b.id);b.atWarWith.add(a.id);living.wars.push({a:a.id,b:b.id,reason,started:tickCount});living.wars=living.wars.slice(-40);
 const va=villages.find(v=>v.alive&&v.kingdomId===a.id);tellWorld('La guerre éclate',a.name+' attaque '+b.name+' : '+reason,va?.x,va?.y);return true;
}
function endWar(a,b,reason){a.atWarWith.delete(b.id);b.atWarWith.delete(a.id);living.truces[warKey(a.id,b.id)]=tickCount+5400;tellWorld('Une trêve est signée',a.name+' et '+b.name+' : '+reason);}
function updatePolitics(){
 warPlans.clear();
 for(const k of kingdoms){
  if(!k.alive)continue;const people=units.filter(u=>u.kingdomId===k.id&&u.hp>0&&u.category==='civ'),adults=people.filter(u=>u.age>=16);
  const fighters=adults.filter(u=>!u.traits.has('peaceful')&&!u.traits.has('fearful')).sort((a,b)=>(b.personality?.courage||0)-(a.personality?.courage||0));
  const count=Math.min(fighters.length,Math.max(1,Math.floor(adults.length*(k.atWarWith.size?.5:.2))));
  const recruited=new Set(fighters.slice(0,count).map(u=>u.id));
  for(const u of adults){u.role=recruited.has(u.id)?'soldier':'worker';u.militaryClass=seedNumber(u.id)%3===0?'archer':'infantry';u.morale=kwClamp((u.morale??75)+(k.food>8?.7:-3),0,100);}
  const own=villages.filter(v=>v.alive&&v.kingdomId===k.id),enemy=villages.filter(v=>v.alive&&k.atWarWith.has(v.kingdomId));
  if(enemy.length&&own.length){const home=own[0],target=enemy.sort((a,b)=>Math.hypot(a.x-home.x,a.y-home.y)-Math.hypot(b.x-home.x,b.y-home.y))[0];
   k.warSince??=tickCount;const reason=living.wars.findLast(w=>(w.a===k.id||w.b===k.id)&&(w.a===target.kingdomId||w.b===target.kingdomId))?.reason||'Guerre décidée par le créateur';
   warPlans.set(k.id,{home:home.id,target:target.id,rallyUntil:k.warSince+450,reason});
   if(tickCount%300===0)k.food=Math.max(0,k.food-count*.4);
  }else k.warSince=null;
 }
 if(!worldLaws.diplomacy||tickCount%900!==0)return;
 const live=kingdoms.filter(k=>k.alive&&villagePeople(villages.find(v=>v.kingdomId===k.id)||{id:-1}).length>=4);
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
  const a=live[i],b=live[j],va=villages.find(v=>v.alive&&v.kingdomId===a.id),vb=villages.find(v=>v.alive&&v.kingdomId===b.id),key=warKey(a.id,b.id),distance=Math.hypot(va.x-vb.x,va.y-vb.y);
  if(a.atWarWith.has(b.id)){if(tickCount-(a.warSince||tickCount)>5400&&(a.food<8||b.food<8||worldRandom()<.15))endWar(a,b,'les pertes et les réserves imposent une pause');continue;}
  if(living.truces[key]>tickCount||distance>75)continue;
  const ore=living.sites.find(s=>s.kind==='ore'&&Math.hypot(s.x-va.x,s.y-va.y)<35&&Math.hypot(s.x-vb.x,s.y-vb.y)<35);
  const grudge=living.grudges[key]||0,pressure=(distance<35?.2:.04)+(a.food<25||b.food<25?.13:0)+(a.race==='orc'||b.race==='orc'?.1:0)+Math.min(.25,grudge*.02)+(ore?.2:0);
  if(worldRandom()<pressure){startWar(a,b,ore?'contrôle du minerai découvert après un impact':grudge?'vengeance pour les attaques passées':a.food<25||b.food<25?'accès aux terres nourricières':'rivalité territoriale');break;}
 }
}
const livingYear=handleYearlyEvents;
handleYearlyEvents=function(){const diplomacy=worldLaws.diplomacy;worldLaws.diplomacy=false;try{livingYear();}finally{worldLaws.diplomacy=diplomacy;}};
function setDecision(u,decision,reason){u.task=decision;u.thought=reason;if(u.brain?.decision!==decision||u.brain?.reason!==reason)u.brain={decision,reason,since:tickCount};}
function fleeCitizen(u,enemy){
 const home=villages.find(v=>v.id===u.villageId),safe=villages.filter(v=>v.alive&&v.kingdomId===u.kingdomId&&Math.hypot(v.x-enemy.x,v.y-enemy.y)>10).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
 setDecision(u,u.age<16?'Cherche un abri':'Évacue le quartier',u.hp<u.maxHp*.35?'Mes blessures rendent le combat trop risqué.':'Je protège ma vie et je rejoins un abri.');
 if(safe&&Math.hypot(safe.x-u.x,safe.y-u.y)>4)navigate(u,safe.x,safe.y);else{const a=Math.atan2(u.y-enemy.y,u.x-enemy.x);moveTowards(u,u.x+Math.cos(a)*8,u.y+Math.sin(a)*8);}
 u.lifeGoal=null;
}
function soldierAI(u){
 const k=kingdoms[u.kingdomId];if(!k?.alive)return false;
 const threats=[...spatial.query(u.x,u.y,13)].filter(n=>n.hp>0&&n.type!=='karim'&&areHostile(u,n));
 if(u.role!=='soldier'&&threats.length){
  const kin=threats.find(n=>n.lastVictimId&&units.some(p=>p.id===n.lastVictimId&&p.clanId===u.clanId));
  if(u.age>=16&&u.personality.courage>75&&!u.traits.has('peaceful')&&(kin||Math.hypot(threats[0].x-u.x,threats[0].y-u.y)<2)){setDecision(u,'Défend son clan','Un proche est menacé. Je lui porte secours.');}
  else{fleeCitizen(u,threats[0]);return true;}
 }
 if(u.role!=='soldier'&&!threats.length)return false;
 u.cooldown=Math.max(0,u.cooldown-1);u.morale??=75;
 const home=villages.find(v=>v.id===u.villageId),plan=warPlans.get(k.id);
 if((u.hp<u.maxHp*.28||u.morale<22||u.hunger<8)&&home){
  setDecision(u,'Bats en retraite',u.hunger<8?'Sans vivres, je ne peux plus tenir la ligne.':'Je dois me soigner et reprendre courage.');navigate(u,home.x,home.y);
  if(Math.hypot(u.x-home.x,u.y-home.y)<4&&k.food>=1&&tickCount%30===0){k.food--;u.hp=Math.min(u.maxHp,u.hp+u.maxHp*.03);u.hunger=Math.min(100,u.hunger+5);u.morale=Math.min(100,u.morale+4);}return true;
 }
 const target=threats.sort((a,b)=>(a.role==='soldier'?-2:0)+Math.hypot(a.x-u.x,a.y-u.y)-((b.role==='soldier'?-2:0)+Math.hypot(b.x-u.x,b.y-u.y)))[0];
 if(target){
  const ranged=u.militaryClass==='archer',range=ranged?7:1.55,d=Math.hypot(target.x-u.x,target.y-u.y);u.targetId=target.id;
  setDecision(u,ranged?'Tire depuis l’arrière':'Engage l’ennemi',target.kingdomId>=0?'Je protège mon royaume contre '+kingdoms[target.kingdomId]?.name+'.':'Une créature menace notre village.');
  if(ranged&&d<2.8){const a=Math.atan2(u.y-target.y,u.x-target.x);moveTowards(u,u.x+Math.cos(a)*4,u.y+Math.sin(a)*4);}
  else if(d>range)navigate(u,target.x,target.y);
  if(d<=range&&!u.cooldown){u.cooldown=ranged?42:28;u.attackUntil=tickCount+9;u.lastAttackAt=tickCount;u.lastVictimId=target.id;
   if(ranged)projectiles.push({x:u.x,y:u.y-.5,target,speed:.48,dmg:u.dmg,attacker:u,color:'#ffe3a0',kind:'arrow'});else performHit(u,target);
  }return true;
 }
 if(plan){
  const destination=villages.find(v=>v.id===plan.target&&v.alive),rally=villages.find(v=>v.id===plan.home);if(!destination)return false;
  if(tickCount<plan.rallyUntil){setDecision(u,'Rassemblement de l’armée',plan.reason);navigate(u,rally.x+(seedNumber(u.id)%5)-2,rally.y+4);return true;}
  setDecision(u,'Marche sur '+destination.name,plan.reason);
  const defenses=villageBuildings(destination).filter(b=>['tower','hall'].includes(b.type)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)),b=defenses[0];
  const dest=b||destination,range=u.militaryClass==='archer'?5:1.8;
  if(Math.hypot(dest.x-u.x,dest.y-u.y)>range)navigate(u,dest.x,dest.y);
  else if(b&&!u.cooldown){u.cooldown=36;b.hp-=u.dmg;u.attackUntil=tickCount+9;spawnParticle(b.x,b.y,0,-.12,'#ffcf84',15,2);if(b.hp<=0){if(b.type==='hall'){b.hp=1;destination.capture=Math.max(35,destination.capture);}else{b.originalType=b.type;b.type='ruin';b.ruined=true;b.construction=null;}}}
  return true;
 }
 // Peace-time guards retain normal needs, rather than patrolling until starvation.
 if(u.hunger<45||u.energy<25){chooseIntention(u);return enactIntention(u);}
 if(home){setDecision(u,'Patrouille aux frontières','Je surveille les abords du village.');if(tickCount%120===0){u.targetX=home.x+(worldRandom()-.5)*18;u.targetY=home.y+(worldRandom()-.5)*18;}moveTowards(u,u.targetX,u.targetY);return true;}return false;
}
const livingAI=updateUnitAI;
updateUnitAI=function(u){
 if(u.type==='karim'||u.provokeKarim||u.traits.has('madness'))return livingAI(u);
 if(isWild(u))return wildAI(u);
 // Hostile magical creatures must actually use combat AI, not just wander for food.
 if(['haunt','fire','frost','raider','spore'].includes(SPECIES_BEHAVIOR[u.type]?.behavior))return baseAI(u);
 if(u.category==='civ'&&worldLaws.individualLife){
  ensureIdentity(u);
  if(u.migration){const target=villages.find(v=>v.id===u.migration.to&&v.alive);if(!target){u.migration=null;}else{setDecision(u,'Cherche un nouveau foyer',u.migration.reason);navigate(u,target.x,target.y);if(Math.hypot(u.x-target.x,u.y-target.y)<5){const old=u.villageId;u.villageId=target.id;u.kingdomId=target.kingdomId;u.isKing=false;u.clanId=null;ensureIdentity(u);remember(u,'Je me suis installé à '+target.name+'.',8);u.migration=null;living.stats.refugees++;repairKings();}return;}}
  if(soldierAI(u)){if(tickCount%30===0&&!u.traits.has('fireproof')){const i=tileAt(u.x,u.y);if(terrain[i]===T_LAVA)u.hp-=20;else if(fireTimer[i])u.hp-=6;}return;}
 }
 livingAI(u);
};
const livingHit=performHit;
performHit=function(a,b){
 if(!a||!b||b.hp<=0)return;a.lastAttackAt=tickCount;a.lastVictimId=b.id;a.attackUntil=tickCount+10;
 const before=b.hp,saved=a.dmg;
 if(a.category==='civ'){const v=villages.find(v=>v.id===a.villageId),era=v?ensureEra(v).era:0;a.dmg*=1+era*.06;if(a.hunger<15)a.dmg*=.65;}
 try{livingHit(a,b);}finally{a.dmg=saved;}
 if(b.type==='karim')return;
 b.hurtUntil=tickCount+7;b.lastAttackerId=a.id;
 if(b.category==='civ'){b.morale=Math.max(0,(b.morale??75)-4);if(tickCount-(b.lastFearMemory||-1000)>300){remember(b,(a.name||'Un ennemi')+' m’a attaqué. Je m’en souviendrai.',-7);b.lastFearMemory=tickCount;}}
 if(before>0&&b.hp<=0){living.stats.battles++;if(a.kingdomId>=0&&b.kingdomId>=0&&a.kingdomId!==b.kingdomId){const key=warKey(a.kingdomId,b.kingdomId);living.grudges[key]=(living.grudges[key]||0)+1;}for(const n of spatial.query(b.x,b.y,7))if(n.category==='civ'&&n.kingdomId===b.kingdomId)n.morale=Math.max(0,(n.morale??75)-9);}
};
const livingDeath=handleUnitDeath;
handleUnitDeath=function(u,i){
 if(isWild(u)){if(u.wild?.deathCause==='Vieillesse')living.stats.oldAge++;if(u.wild?.deathCause==='Famine')living.stats.starvation++;forage[tileAt(u.x,u.y)]=Math.min(30,forage[tileAt(u.x,u.y)]+8);}
 livingDeath(u,i);
};

// Context creates ambitions and migration, without inventing or running new program code.
const livingIntention=chooseIntention;
chooseIntention=function(u){
 livingIntention(u);const v=villages.find(v=>v.id===u.villageId),k=kingdoms[u.kingdomId];if(!v||!k)return;
 if(u.hunger<40||u.energy<25||u.lifeGoal?.type==='pray')return;
 const friend=units.find(n=>u.friends?.includes(n.id)&&n.hp>0&&n.hp<n.maxHp*.6&&Math.hypot(n.x-u.x,n.y-u.y)<12);
 if(friend&&u.personality.empathy>65){u.lifeGoal={type:'help',target:friend.id,x:friend.x,y:friend.y};setDecision(u,'Secourt un ami','Je ne laisse pas '+friend.name+' blessé derrière moi.');}
 if(living.intensity>0&&tickCount>(u.nextMigration||0)&&tickCount%900<90&&(k.food<8||ensureEra(v).disasters>1)&&u.personality.courage<65){
  const target=villages.filter(n=>n.id!==v.id&&n.alive&&!k.atWarWith.has(n.kingdomId)&&kingdoms[n.kingdomId]?.food>40&&capacity(n)>villagePeople(n).length).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  u.nextMigration=tickCount+5400;if(target){u.migration={to:target.id,reason:k.food<8?'La famine me pousse à chercher un village accueillant.':'Notre village a subi trop de catastrophes.'};remember(u,u.migration.reason,-5);}
 }
};

const INVENTIONS={
 human:{name:'Académie des inventeurs',type:'library',asset:'tower',effect:'Accélère les connaissances du village.'},
 elf:{name:'Arbre des refuges',type:'temple',asset:'treant',effect:'Restaure la nourriture des sols proches.'},
 dwarf:{name:'Forge runique',type:'workshop',asset:'foundry',effect:'Produit de la pierre et renforce les armes.'},
 orc:{name:'Arène des clans',type:'barracks',asset:'tower',effect:'Rend du courage aux défenseurs.'},
 sylvan:{name:'Jardin des spores',type:'hospital',asset:'greenhouse',effect:'Nourrit le village et restaure les sols.'},
 dunefolk:{name:'Tour solaire',type:'reactor',asset:'beacon',effect:'Produit de l’énergie et des ressources.'},
 crystalian:{name:'Résonateur de cristal',type:'observatory',asset:'crystal',effect:'Soigne les proches et accélère la recherche.'},
 drakonid:{name:'Forge d’obsidienne',type:'workshop',asset:'foundry',effect:'Produit pierre et métal pour le village.'},
 fenfolk:{name:'Jardins flottants',type:'windmill',asset:'greenhouse',effect:'Produit des vivres même pendant la sécheresse.'},
 automaton:{name:'Fonderie autonome',type:'workshop',asset:'foundry',effect:'Assemble des automates en consommant matériaux et énergie.'}
};
function buildInvention(v){
 if(!v?.alive||!worldLaws.urbanDevelopment)return false;const kind=INVENTIONS[v.culture||kingdoms[v.kingdomId]?.race],c=ensureEra(v),k=kingdoms[v.kingdomId];
 if(!kind||c.era<1||villagePeople(v).length<5||k.wood<45||k.stone<40||buildings.some(b=>b.villageId===v.id&&b.invention&&!b.ruined))return false;
 const b=strategicSpot(v,kind.type,true);if(!b)return false;
 b.invention=v.culture||k.race;b.tier=1;b.originalType=kind.type;b.culture=v.culture;b.maxHp=b.hp=350;
 if(!markProject(v,b,1)){buildings.splice(buildings.indexOf(b),1);return false;}
 b.construction.required=Math.max(500,b.construction.required);b.lastProduction=tickCount;
 tellWorld('Une idée devient un chantier',v.name+' invente « '+kind.name+' ». '+kind.effect,v.x,v.y);living.stats.inventions++;return true;
}
function updateInventions(){
 for(const b of buildings){
  if(!b.invention||b.ruined||b.construction)continue;const v=villages.find(v=>v.id===b.villageId&&v.alive),k=v&&kingdoms[v.kingdomId];if(!k)continue;
  const c=ensureEra(v),kind=b.invention;
  if(['human','crystalian'].includes(kind))c.research+=1;
  if(['dwarf','drakonid','dunefolk'].includes(kind)){k.stone+=1.2;k.gold+=.25;}
  if(['elf','sylvan','fenfolk'].includes(kind)){k.food+=2;for(let y=b.y-3;y<=b.y+3;y++)for(let x=b.x-3;x<=b.x+3;x++)forage[tileAt(x,y)]=Math.min(24,forage[tileAt(x,y)]+1);}
  if(kind==='orc')for(const u of villagePeople(v))u.morale=Math.min(100,(u.morale??75)+1);
  if(kind==='crystalian')for(const u of spatial.query(b.x,b.y,8))if(u.kingdomId===k.id)u.hp=Math.min(u.maxHp,u.hp+2);
  if(kind==='automaton'){
   c.energy=Math.min(100,c.energy+2);
   if(worldLaws.expansion&&tickCount-(b.lastProduction||0)>2700&&c.energy>=35&&k.stone>=25&&k.gold>=10&&capacity(v)>villagePeople(v).length&&units.length<MAX_UNITS){
    b.lastProduction=tickCount;c.energy-=35;k.stone-=25;k.gold-=10;const u=spawnUnit(b.x+1,b.y+1,'automaton');if(u){u.kingdomId=k.id;u.villageId=v.id;u.age=18;u.clanId=null;ensureIdentity(u);u.origin='Assemblé dans '+INVENTIONS.automaton.name;remember(u,'Mon atelier vient de m’activer.',10);tellWorld('Un automate s’éveille',v.name+' assemble '+u.name+' dans sa fonderie.',b.x,b.y);}
   }
  }
 }
}
const livingComplete=completeProject;
completeProject=function(b){livingComplete(b);if(b.invention){tellWorld('Construction achevée',INVENTIONS[b.invention].name+' entre en service.',b.x,b.y);b.lastProduction=tickCount;}};
const livingExplosion=triggerExplosion;
triggerExplosion=function(x,y,r,burn,crater,lava,nuke){
 livingExplosion(x,y,r,burn,crater,lava,nuke);navFields.clear();
 if(r>=6){living.sites.push({kind:lava&&crater&&!nuke?'impact':'ruins',x,y,r,tick:tickCount,stage:0});living.sites=living.sites.slice(-40);for(let yy=Math.max(0,y-r);yy<=Math.min(GRID_H-1,y+r);yy++)for(let xx=Math.max(0,x-r);xx<=Math.min(GRID_W-1,x+r);xx++)forage[tileAt(xx,yy)]=0;
  for(const u of spatial.query(x,y,r*1.7))if(u.category==='civ'){u.morale=Math.max(10,(u.morale||75)-20);u.nextMigration=0;}
 }
};
const livingLandscape=updateLandscape;
updateLandscape=function(){
 // Impact centres remain geological scars; their rims can become useful ground.
 const centres=living.sites.filter(s=>['impact','ore'].includes(s.kind)).map(s=>tileAt(s.x,s.y));
 for(const i of centres)if(scarCells.has(i)&&scarKind[i]!==4)scarAge[i]=Math.max(scarAge[i],tickCount-600);
 livingLandscape();
 for(const s of living.sites){
  if(s.kind==='impact'&&tickCount-s.tick>1800){
   let placed=0;for(let j=0;j<16;j++){const a=j*Math.PI/8,x=kwClamp(Math.round(s.x+Math.cos(a)*(s.r*.8)),1,GRID_W-2),y=kwClamp(Math.round(s.y+Math.sin(a)*(s.r*.8)),1,GRID_H-2),i=tileAt(x,y);if(terrain[i]>1&&terrain[i]!==T_LAVA){terrain[i]=T_MOUNTAIN;props[i]=j%3?PROP_IRON:PROP_GOLD;scarCells.delete(i);drawTileToBuffer(x,y);placed++;}}
   if(placed){s.kind='ore';s.stage=1;tellWorld('Le cratère révèle du minerai','De nouvelles ressources attirent les mineurs et peuvent susciter des rivalités.',s.x,s.y);}
  }
 }
};
const livingBless=grantGreatBlessing;
grantGreatBlessing=function(){livingBless();const g=getKarim();if(g&&!living.sites.some(s=>s.kind==='holy'&&Math.hypot(s.x-g.x,s.y-g.y)<15)){living.sites.push({kind:'holy',x:g.x,y:g.y,tick:tickCount,stage:0});tellWorld('Un lieu de pèlerinage est né','Les témoins de la bénédiction de KARIM transmettent ce lieu à leur village.',g.x,g.y);}};
const livingCapture=captureVillage;
captureVillage=function(v,newId){const old=v.kingdomId;livingCapture(v,newId);v.occupation={former:old,since:tickCount,unrest:55};for(const u of villagePeople(v)){remember(u,'Notre village a été conquis. Je me méfie du nouveau pouvoir.',-20);u.morale=35;} };
function triggerLivingEvent(kind=null){
 if(living.intensity===0)return false;const active=villages.filter(v=>v.alive&&villagePeople(v).length>=4);if(!active.length)return false;
 kind??=livingPick(['invention','invention','festival','migration','pilgrimage','discovery','founding','weather','rebellion']);
 if(kind==='invention'){const first=livingPick(active.filter(v=>v.culture==='automaton'));for(const v of first?[first,...active.filter(v=>v!==first)]:active){if(buildInvention(v))return true;}return false;}
 if(kind==='festival'){const v=livingPick(active.filter(v=>kingdoms[v.kingdomId].food>55&&!kingdoms[v.kingdomId].atWarWith.size));if(!v)return false;kingdoms[v.kingdomId].food-=25;for(const u of villagePeople(v)){remember(u,'Notre fête a rapproché les clans.',15);u.morale=Math.min(100,(u.morale||75)+12);}tellWorld('Une fête improvisée',v.name+' partage ses réserves. Les habitants reprennent courage.',v.x,v.y);return true;}
 if(kind==='migration'){const v=livingPick(active.filter(v=>kingdoms[v.kingdomId].food<30||ensureEra(v).disasters>0)),target=v&&livingPick(active.filter(n=>n.id!==v.id&&!kingdoms[v.kingdomId].atWarWith.has(n.kingdomId)&&kingdoms[n.kingdomId].food>60&&capacity(n)>villagePeople(n).length));if(!v||!target)return false;const members=villagePeople(v).filter(u=>!u.isKing&&u.role!=='soldier').slice(0,4);if(!members.length)return false;for(const u of members)u.migration={to:target.id,reason:'Notre clan cherche un foyer plus sûr.'};tellWorld('Un clan prend la route',members.length+' habitants quittent '+v.name+' pour '+target.name+'.',v.x,v.y);return true;}
 if(kind==='pilgrimage'){const site=living.sites.find(s=>s.kind==='holy'&&s.stage===0),v=site&&nearestVillage(site.x,site.y,null,28);if(!v)return false;const b=strategicSpot(v,'temple',false);if(!b)return false;site.stage=1;b.pilgrimage=true;for(const u of villagePeople(v)){u.faith=Math.min(100,u.faith+20);u.nextPrayer=0;}tellWorld('Un sanctuaire pour KARIM',v.name+' consacre un temple au souvenir de sa bénédiction.',b.x,b.y);return true;}
 if(kind==='discovery'){if(living.sites.filter(s=>s.kind==='relic').length>=8)return false;const v=livingPick(active),x=kwClamp(Math.round(v.x+(worldRandom()-.5)*25),2,GRID_W-3),y=kwClamp(Math.round(v.y+(worldRandom()-.5)*25),2,GRID_H-3);if(!walkable(x,y))return false;living.sites.push({kind:'relic',x,y,tick:tickCount,stage:0});ensureEra(v).research+=25;const guardian=worldRandom()<.4&&units.length<MAX_UNITS?spawnUnit(x,y,'golem'):null;tellWorld('Une relique oubliée',v.name+' découvre des connaissances anciennes'+(guardian?' et réveille un gardien.':'.'),x,y);return true;}
 if(kind==='founding'){const v=livingPick(active.filter(v=>villagePeople(v).length>18&&kingdoms[v.kingdomId].wood>100&&kingdoms[v.kingdomId].stone>60));if(!v)return false;const settlers=villagePeople(v).filter(u=>!u.isKing&&u.personality.ambition>65).slice(0,5);if(settlers.length<3)return false;for(let j=0;j<20;j++){const a=worldRandom()*Math.PI*2,x=Math.round(v.x+Math.cos(a)*25),y=Math.round(v.y+Math.sin(a)*25);if(!walkable(x,y)||nearestVillage(x,y,null,19))continue;
   const k=kingdoms[v.kingdomId];k.wood-=100;k.stone-=60;const fresh={id:nextVillageId++,name:generateName(k.race),x,y,kingdomId:k.id,alive:true,capture:0,captor:-1,graceUntil:0,culture:k.race};villages.push(fresh);ensureEra(fresh);buildings.push({x,y,type:'hall',originalType:'hall',kingdomId:k.id,villageId:fresh.id,hp:300,maxHp:300,tier:1,ruined:false});for(const u of settlers)u.migration={to:fresh.id,reason:'Notre ambition : fonder notre propre village.'};borderDirty=true;tellWorld('Des fondateurs prennent leur indépendance',settlers.length+' habitants fondent '+fresh.name+' au sein de leur royaume.',x,y);return true;}return false;}
 if(kind==='weather'){if(hazards.length>2)return false;const v=livingPick(active),type=worldWeather.season===3?'blizzard':worldWeather.season===1?'drought':'flood';return queueWeather(v,type,v.x+(worldRandom()-.5)*20,v.y+(worldRandom()-.5)*20);}
 if(kind==='rebellion'){const v=livingPick(active.filter(v=>v.occupation&&tickCount-v.occupation.since>3600&&ensureEra(v).mood<45));if(!v)return false;const people=villagePeople(v),founder=people.find(u=>u.age>=16);if(!founder)return false;const oldId=v.kingdomId,k={...kingdoms[oldId],id:kingdoms.length,name:'Commune de '+v.name,centerX:v.x,centerY:v.y,king:founder,food:20,wood:20,stone:10,gold:0,atWarWith:new Set(),color:KINGDOM_THEMES[kingdoms.length%KINGDOM_THEMES.length].color,warSince:null};kingdoms.push(k);v.kingdomId=k.id;v.occupation=null;for(const u of people){u.kingdomId=k.id;u.isKing=u===founder;u.morale=80;}for(const b of buildings)if(b.villageId===v.id)b.kingdomId=k.id;startWar(k,kingdoms[oldId],'révolte contre l’occupation');borderDirty=true;return true;}
 return false;
}
function updateLivingEvents(){
 if(!living.intensity||tickCount<living.nextEvent)return;
 living.nextEvent=tickCount+(living.intensity===2?900:1800)+Math.floor(worldRandom()*1200);
 for(let tries=0;tries<4;tries++)if(triggerLivingEvent())break;
}
const livingStep=stepSimulation;
stepSimulation=function(){
 livingStep();
 if(tickCount%30===0){updateEcology();if(tickCount%150===0)updatePolitics();if(tickCount%150===0)updateInventions();updateLivingEvents();}
};
const livingSerialize=serializeWorld;
serializeWorld=function(){const d=JSON.parse(livingSerialize());d.living={...living,forage:Array.from(forage,n=>Math.round(n*100)/100)};return JSON.stringify(d);};
const livingValidate=validateSnapshot;
validateSnapshot=function(raw){
 const d=livingValidate(raw),s=d.living;if(!s)return d;
 if(s.version!==LIVING_VERSION||![0,1,2].includes(s.intensity)||!Number.isSafeInteger(s.nextEvent)||s.nextEvent<0||!Array.isArray(s.forage)||s.forage.length!==GRID_W*GRID_H||s.forage.some(n=>!Number.isFinite(n)||n<0||n>100))throw Error('État écologique invalide.');
 for(const [key,max] of [['stories',80],['sites',40],['wars',40]])if(!Array.isArray(s[key])||s[key].length>max)throw Error('Chronique du monde invalide.');
 for(const p of s.sites)if(!['impact','ore','ruins','holy','relic'].includes(p.kind)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>=GRID_W||p.y>=GRID_H||!Number.isFinite(p.tick))throw Error('Lieu historique invalide.');
 for(const p of s.stories)if(typeof p.title!=='string'||typeof p.text!=='string'||p.title.length>200||p.text.length>1000)throw Error('Récit invalide.');
 for(const key of ['stats','grudges','truces'])if(!s[key]||Array.isArray(s[key])||typeof s[key]!=='object'||Object.values(s[key]).some(n=>!Number.isFinite(n)||n<0))throw Error('Compteur du monde invalide.');
 for(const u of d.units){if(u.wild?.bornAt!=null&&(!Number.isFinite(u.wild.bornAt)||!Number.isFinite(u.wild.lifespan)||u.wild.lifespan<1))throw Error('Cycle de vie invalide.');if(u.migration&&(!Number.isInteger(u.migration.to)||typeof u.migration.reason!=='string'))throw Error('Migration invalide.');}
 return d;
};
const livingRestore=restoreWorld;
restoreWorld=function(raw){const d=validateSnapshot(raw);livingRestore(raw);resetLiving();if(d.living){const {forage:saved,...state}=d.living;living=state;forage=Float32Array.from(saved);}else{for(const u of units)ensureEcology(u);if(d.seed==='KREAWORLD-LES-AGES'){living.demo=true;worldLaws.diplomacy=true;}tellWorld('Le monde devient vivant','Cette sauvegarde utilise désormais des réserves naturelles limitées et des cycles de vie.');}navFields.clear();warPlans.clear();if(typeof refreshLivingPanel==='function')refreshLivingPanel();return true;};
