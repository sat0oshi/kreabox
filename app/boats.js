/* Real owned vessels: construction, water-only paths, fishing and embarkation. */
let vessels=[],nextVessel=1;
const boatArt={};for(const type of ['rowboat','fishing','sailboat']){const im=new Image();im.src='assets/atlas/boat-'+type+'.png';boatArt[type]=im;}
const seaCell=i=>i>=0&&i<terrain.length&&terrain[i]<=1;
function shoreAt(i){const x=i%GRID_W,y=Math.floor(i/GRID_W);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx>0&&ny>0&&nx<GRID_W-1&&ny<GRID_H-1&&walkable(nx,ny))return {x:nx+.5,y:ny+.5};}return null;}
function coastFor(v){let best=null;for(let y=Math.max(1,v.y-14);y<Math.min(GRID_H-1,v.y+15);y++)for(let x=Math.max(1,v.x-14);x<Math.min(GRID_W-1,v.x+15);x++){const i=y*GRID_W+x;if(!seaCell(i))continue;const land=shoreAt(i);if(!land||buildings.some(b=>!b.ruined&&Math.hypot(b.x-land.x,b.y-land.y)<2)||landField(v.x,v.y)[tileAt(land.x,land.y)]<0)continue;const d=Math.hypot(land.x-v.x,land.y-v.y);if(!best||d<best.d)best={sea:i,land,d};}return best;}
function makeShipyard(v){
 if(!v?.alive||ensureEra(v).era<1)return false;const k=kingdoms[v.kingdomId];if(!k||k.wood<35||k.stone<20)return false;
 if(buildings.some(b=>b.villageId===v.id&&b.harbor&&!b.ruined))return true;
 const coast=coastFor(v);if(!coast)return false;
 const b={x:Math.floor(coast.land.x),y:Math.floor(coast.land.y),type:'port',originalType:'port',tier:1,villageId:v.id,kingdomId:k.id,hp:260,maxHp:260,ruined:false,harbor:coast};
 if(buildings.some(n=>!n.ruined&&Math.hypot(n.x-b.x,n.y-b.y)<2))return false;
 if(!markProject(v,b,1))return false;buildings.push(b);borderDirty=true;buildRoadBetween(v.x,v.y,b.x,b.y);tellWorld('Un chantier naval ouvre',v.name+' prépare ses premières traversées.',b.x,b.y);return true;
}
function waterRoute(start,tx,ty,exactSea=null){
 if(!seaCell(start))return null;const prev=new Int32Array(terrain.length).fill(-2),q=new Int32Array(terrain.length);let head=0,tail=1,best=-1,score=Infinity;q[0]=start;prev[start]=-1;
 const field=exactSea==null?landField(tx,ty):null;
 while(head<tail){const i=q[head++],x=i%GRID_W,y=Math.floor(i/GRID_W);
  if(exactSea===i){best=i;break;}
  if(exactSea==null){const shore=shoreAt(i);if(shore&&field[tileAt(shore.x,shore.y)]>=0){const d=Math.hypot(shore.x-tx,shore.y-ty);if(d<score){score=d;best=i;}}}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,j=ny*GRID_W+nx;if(nx<1||ny<1||nx>=GRID_W-1||ny>=GRID_H-1||prev[j]!==-2||!seaCell(j))continue;prev[j]=i;q[tail++]=j;}
 }
 if(best<0)return null;const cells=[];for(let i=best;i!==start;i=prev[i])cells.push(i);cells.reverse();return {cells,landing:shoreAt(best),destination:best};
}
function orderBoat(v,type='rowboat'){
 const dock=buildings.find(b=>b.villageId===v.id&&b.harbor&&!b.ruined&&!b.construction),k=kingdoms[v.kingdomId];
 if(!dock||!k||vessels.length>=300||vessels.filter(b=>b.villageId===v.id).length>=3||k.wood<30||k.stone<5||!seaCell(dock.harbor.sea))return false;
 k.wood-=30;k.stone-=5;const i=dock.harbor.sea;
 vessels.push({id:nextVessel++,villageId:v.id,kingdomId:k.id,type,x:i%GRID_W+.5,y:Math.floor(i/GRID_W)+.5,home:i,land:dock.harbor.land,state:'building',work:0,required:450,route:[],passengers:[],capacity:type==='sailboat'?6:3,waitUntil:0,catch:0});return true;
}
function shipEconomy(){for(const v of villages){if(!v.alive||!kingdoms[v.kingdomId]?.alive||ensureEra(v).era<1||villagePeople(v).length<3)continue;
 const dock=buildings.find(b=>b.villageId===v.id&&b.harbor&&!b.ruined);if(!dock){if(worldLaws.urbanDevelopment)makeShipyard(v);continue;}if(dock.construction)continue;
 const own=vessels.filter(b=>b.villageId===v.id);if(worldLaws.urbanDevelopment&&own.length<2)orderBoat(v,own.length?'fishing':ensureEra(v).era>=3?'sailboat':'rowboat');
}}
function vesselById(id){return vessels.find(b=>b.id===id);}
function boardRequest(u,tx,ty){
 if(u.boatId)return true;
 const destination=tileAt(tx,ty);let boat=u.seaTicket&&vesselById(u.seaTicket.boat);
 if(boat&&(!['idle','boarding'].includes(boat.state)||boat.kingdomId!==u.kingdomId||boat.expeditionId&&!boat.expeditionCrew?.includes(u.id))){u.seaTicket=null;boat=null;}
 if(!boat){boat=vessels.filter(b=>b.kingdomId===u.kingdomId&&(!b.expeditionId||b.expeditionCrew?.includes(u.id))&&b.type!=='fishing'&&['idle','boarding'].includes(b.state)&&b.passengers.length<b.capacity&&(!b.trip||b.trip.goal===destination)&&landField(b.land.x,b.land.y)[tileAt(u.x,u.y)]>=0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(!boat){setDecision(u,'Attend une embarcation','Le village doit construire un chantier naval et un bateau.');return true;}u.seaTicket={boat:boat.id};}
 setDecision(u,'Rejoint le bateau','Une embarcation du village permet de franchir l’eau.');
 if(Math.hypot(u.x-boat.land.x,u.y-boat.land.y)>.9){moveTowards(u,boat.land.x,boat.land.y);return true;}
 if(!boat.trip){const route=waterRoute(tileAt(boat.x,boat.y),tx,ty);if(!route||!route.cells.length){u.seaTicket=null;u.task='Aucun passage maritime';return true;}boat.trip={...route,goal:destination};boat.route=route.cells;boat.state='boarding';boat.waitUntil=tickCount+90;}
 if(boat.passengers.length>=boat.capacity)return true;
 boat.passengers.push(u.id);u.boatId=boat.id;u.embarked=true;u.seaTicket=null;u.x=boat.x;u.y=boat.y;u.task='À bord';return true;
}
const shipNavigate=navigate;
navigate=function(u,tx,ty){if(u.category==='civ'&&(u.boatId||landField(tx,ty)[tileAt(u.x,u.y)]<0))return boardRequest(u,tx,ty);return shipNavigate(u,tx,ty);};
const shipAI=updateUnitAI;
updateUnitAI=function(u){if(u.boatId){const b=vesselById(u.boatId);if(b){u.x=b.x;u.y=b.y;u.task='Navigue vers une autre rive';u.moving=false;return;}u.boatId=null;u.embarked=false;}return shipAI(u);};
const shipIntention=enactIntention;
enactIntention=function(u){if(u.lifeGoal?.type==='trade'){const v=villages.find(v=>v.id===u.lifeGoal.villageId&&v.alive);if(v&&landField(v.x,v.y)[tileAt(u.x,u.y)]<0){navigate(u,v.x,v.y);return true;}}return shipIntention(u);};
function returnBoat(b){const route=waterRoute(tileAt(b.x,b.y),0,0,b.home);if(route){b.route=route.cells;b.state='returning';}else b.state='stranded';}
function updateShips(){for(const b of vessels){
 b.passengers=b.passengers.filter(id=>units.some(u=>u.id===id&&u.hp>0));
 if(b.state==='building'){const v=villages.find(v=>v.id===b.villageId&&v.alive),dock=buildings.find(n=>n.villageId===b.villageId&&n.harbor&&!n.ruined);if(v&&dock&&villagePeople(v).length)b.work+=Math.min(1,villagePeople(v).length*.1);if(b.work>=b.required){b.state='idle';tellWorld('Un bateau est mis à l’eau',b.type==='fishing'?'La pêche peut commencer.':'Le village dispose d’un transport maritime.',b.x,b.y);}continue;}
 if(!seaCell(tileAt(b.x,b.y))){b.state='stranded';const land=walkable(b.x,b.y)?{x:b.x,y:b.y}:shoreAt(tileAt(b.x,b.y));if(land){for(const id of b.passengers){const u=units.find(n=>n.id===id);if(u){u.x=land.x;u.y=land.y;u.boatId=null;u.embarked=false;}}b.passengers=[];}continue;}
 if(b.state==='boarding'&&tickCount>=b.waitUntil){if(!b.passengers.length){b.trip=null;b.route=[];b.state='idle';}else b.state='sailing';}
 if(b.state==='idle'&&b.type==='fishing'&&tickCount>=b.waitUntil){
  let target=null;for(let j=0;j<20;j++){const x=kwClamp(Math.floor(b.x+worldRandom()*18-9),1,GRID_W-2),y=kwClamp(Math.floor(b.y+worldRandom()*18-9),1,GRID_H-2),i=y*GRID_W+x;if(seaCell(i)&&Math.hypot(x-b.x,y-b.y)>3){target=i;break;}}
  if(target!=null){const route=waterRoute(tileAt(b.x,b.y),0,0,target);if(route){b.route=route.cells;b.state='toFish';}}b.waitUntil=tickCount+300;
 }
 if(b.state==='fishing'){if(tickCount%30===0){const i=tileAt(b.x,b.y),amount=Math.min(1,forage[i]);forage[i]-=amount;b.catch+=amount;}if(tickCount>=b.waitUntil)returnBoat(b);}
 if(['sailing','returning','toFish'].includes(b.state)){
  const i=b.route[0];if(i!=null){if(!seaCell(i)){b.state='stranded';continue;}const x=i%GRID_W+.5,y=Math.floor(i/GRID_W)+.5,d=Math.hypot(x-b.x,y-b.y),speed=b.type==='sailboat'?.11:.075;if(d<=speed){b.x=x;b.y=y;b.route.shift();}else{b.x+=(x-b.x)/d*speed;b.y+=(y-b.y)/d*speed;}}
  if(!b.route.length){if(b.state==='sailing'){const land=b.trip?.landing;if(land&&walkable(land.x,land.y)){for(const id of b.passengers){const u=units.find(n=>n.id===id);if(u){u.x=land.x;u.y=land.y;u.boatId=null;u.embarked=false;u.seaTicket=null;u.task='Débarque';}}b.passengers=[];b.trip=null;returnBoat(b);}else b.state='stranded';}
   else if(b.state==='toFish'){b.state='fishing';b.waitUntil=tickCount+300;}
   else{const k=kingdoms[b.kingdomId];if(k&&b.catch>0)k.food+=b.catch;b.catch=0;b.state='idle';b.waitUntil=tickCount+300;}}
 }
 for(const id of b.passengers){const u=units.find(n=>n.id===id);if(u){u.x=b.x;u.y=b.y;}}
 }}
const shipStep=stepSimulation;
stepSimulation=function(){shipStep();updateShips();if(tickCount%300===0)shipEconomy();};
const shipDraw=drawExpansionWorld;
drawExpansionWorld=function(){shipDraw();for(const b of vessels){const im=boatArt[b.type],x=b.x*TILE_SIZE,y=b.y*TILE_SIZE,bob=Math.sin(tickCount*.06+b.id);ctx.save();ctx.globalAlpha=b.state==='building'?.5:1;ctx.imageSmoothingEnabled=false;if(im?.complete&&im.naturalWidth)ctx.drawImage(im,x-15,y-22+bob,30,30);else{ctx.fillStyle='#c69755';ctx.fillRect(x-9,y-3,18,7);}ctx.fillStyle=kingdoms[b.kingdomId]?.color||'#ddd';ctx.fillRect(x-7,y+8,14,2);if(b.passengers.length){ctx.fillStyle='#fff';ctx.font='8px monospace';ctx.fillText(b.passengers.length,x,y-24);}ctx.restore();}};
const shipUnitDraw=drawKreaworldUnit;drawKreaworldUnit=function(u){if(u.boatId)return true;return shipUnitDraw(u);};
const shipGenerate=generateWorld;generateWorld=function(preset,seed){vessels=[];nextVessel=1;shipGenerate(preset,seed);};
const shipSave=serializeWorld;serializeWorld=function(){const d=JSON.parse(shipSave());d.shipping={version:1,nextVessel,vessels};return JSON.stringify(d);};
const shipValidate=validateSnapshot;
validateSnapshot=function(raw){const d=shipValidate(raw),s=d.shipping;if(!s)return d;if(s.version!==1||!Number.isSafeInteger(s.nextVessel)||!Array.isArray(s.vessels)||s.vessels.length>300)throw Error('Flotte invalide.');const ids=new Set();for(const b of s.vessels){if(!Number.isInteger(b.id)||ids.has(b.id)||b.id>=s.nextVessel||!['rowboat','sailboat','fishing'].includes(b.type)||!['building','idle','boarding','sailing','returning','toFish','fishing','stranded'].includes(b.state)||!Number.isFinite(b.x)||!Number.isFinite(b.y)||b.x<1||b.y<1||b.x>=GRID_W-1||b.y>=GRID_H-1||!d.kingdoms[b.kingdomId]||!Array.isArray(b.route)||b.route.length>terrain.length||!b.route.every(i=>Number.isInteger(i)&&i>=0&&i<terrain.length)||!Array.isArray(b.passengers)||b.passengers.length>6)throw Error('Bateau invalide.');ids.add(b.id);}return d;};
const shipRestore=restoreWorld;restoreWorld=function(raw){const d=validateSnapshot(raw);shipRestore(raw);vessels=d.shipping?.vessels||[];nextVessel=d.shipping?.nextVessel||1;for(const u of units)if(u.boatId&&!vesselById(u.boatId)){u.boatId=null;u.embarked=false;}return true;};
TOOL_CATEGORIES.civs.push({id:'shipyard',name:'Chantier naval',icon:'⛵',desc:'Ouvre un chantier côtier à partir du bronze. Les habitants construisent leurs bateaux.'});
const shipTool=applyToolAt;applyToolAt=function(x,y,first){if(activeTool!=='shipyard')return shipTool(x,y,first);if(first){const v=nearestVillage(x,y,null,22);notify(makeShipyard(v)?'Le chantier naval est prêt ou en construction.':'Il faut un village côtier, le bronze, du bois et de la pierre.');}};
const shipInspect=updateVillageInspector;updateVillageInspector=function(){shipInspect();if(!selectedVillage)return;const v=selectedVillage,bs=vessels.filter(b=>b.villageId===v.id),el=document.createElement('div');el.className='kw-brain';el.textContent='Flotte : '+bs.length+' bateau(x) · '+bs.filter(b=>b.state==='building').length+' en construction · '+bs.reduce((n,b)=>n+b.passengers.length,0)+' passager(s). Les chantiers côtiers construisent un transport et un bateau de pêche.';document.getElementById('villagePanel').appendChild(el);};
