/* 1.2: persistent destinations, material flows and cultural adaptation. */
const horizonMove=moveTowards;
landField=function(tx,ty){
 const x=kwClamp(Math.floor(tx),1,GRID_W-2),y=kwClamp(Math.floor(ty),1,GRID_H-2),key='exact:'+x+','+y,cached=navFields.get(key);if(cached&&tickCount-cached.tick<300)return cached.dist;
 const dist=new Int16Array(GRID_W*GRID_H).fill(-1),queue=new Int32Array(dist.length);let head=0,tail=0;
 if(walkable(x,y)){dist[y*GRID_W+x]=0;queue[tail++]=y*GRID_W+x;}
 while(head<tail){const i=queue[head++],cx=i%GRID_W,cy=Math.floor(i/GRID_W);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy,j=ny*GRID_W+nx;if(nx<1||ny<1||nx>=GRID_W-1||ny>=GRID_H-1||dist[j]>=0||!walkable(nx,ny))continue;dist[j]=dist[i]+1;queue[tail++]=j;}}
 if(navFields.size>32)navFields.delete(navFields.keys().next().value);navFields.set(key,{tick:tickCount,dist});return dist;
};
moveTowards=function(u,tx,ty){
 if(!Number.isFinite(tx)||!Number.isFinite(ty))return;
 const distance=Math.hypot(tx-u.x,ty-u.y),step=Math.max(.002,u.speed)*(hasKarimAura(u)?1.25:1);
 if(distance<Math.max(.12,step)){if(canEnter(u,tx,ty)){u.x=tx;u.y=ty;}u.moving=false;return;}
 const gx=kwClamp(Math.floor(tx),1,GRID_W-2),gy=kwClamp(Math.floor(ty),1,GRID_H-2);
 let wx=tx,wy=ty;
 if(!['divine','flying','spirit','insect','aquatic'].includes(u.category)){
  let clear=canEnter(u,u.x+(tx-u.x)/distance*step,u.y+(ty-u.y)/distance*step);for(let j=1;j<=Math.ceil(distance*4);j++){const f=Math.min(1,j/(distance*4));if(!canEnter(u,u.x+(tx-u.x)*f,u.y+(ty-u.y)*f)){clear=false;break;}}
  if(!clear){
   const key=gx+','+gy;
   if(u.routeKey!==key||!u.routeUntil||tickCount>=u.routeUntil){u.routeKey=key;u.routeUntil=tickCount+90;u.waypoint=null;}
   if(u.waypoint&&Math.hypot(u.x-u.waypoint.x,u.y-u.waypoint.y)<.15)u.waypoint=null;
   if(!u.waypoint){const field=landField(gx,gy),cx=Math.floor(u.x),cy=Math.floor(u.y);let best=field[cy*GRID_W+cx];
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+dx,y=cy+dy;if(x<1||y<1||x>=GRID_W-1||y>=GRID_H-1)continue;const d=field[y*GRID_W+x];if(d>=0&&(best<0||d<best)){best=d;u.waypoint={x:x+.5,y:y+.5};}}
   }
   if(!u.waypoint){u.moving=false;return;}wx=u.waypoint.x;wy=u.waypoint.y;
  }else u.waypoint=null;
 }
 const d=Math.hypot(wx-u.x,wy-u.y);if(d<.001){u.moving=false;return;}const dx=(wx-u.x)/d*Math.min(step,d),dy=(wy-u.y)/d*Math.min(step,d);
 if(canEnter(u,u.x+dx,u.y+dy)){u.x+=dx;u.y+=dy;u.moving=true;if(Math.abs(dx)>.004)u.facing=dx>0?1:-1;}else u.moving=false;
};
// KARIM floats above obstacles. The original baseMove bypassed collision routing
// and flipped direction whenever he overshot his destination.
updateKarimMotion=function(u){
 if(karimState.revenge){u.action=tickCount-karimState.revenge.started>120?'punishment':'anger';u.task='Prépare son jugement';return;}
 if(u.actionUntil>tickCount&&['prayer','blessing','power'].includes(u.action)){u.moving=false;return;}
 if(!u.divineDestination||tickCount>=u.divineDestination.until){
  const angle=worldRandom()*Math.PI*2;
  u.divineDestination={x:kwClamp(u.x+Math.cos(angle)*4,2,GRID_W-3),y:kwClamp(u.y+Math.sin(angle)*4,2,GRID_H-3),until:tickCount+240};
 }
 u.targetX=u.divineDestination.x;u.targetY=u.divineDestination.y;moveTowards(u,u.targetX,u.targetY);u.action=u.moving?'walk':'idle';u.task=karimState.gift?'Veille sur son âge d’or':'Explore paisiblement';
};
function horizonVillage(v){return v.horizons??={identity:'Pionniers',ore:0,metal:0,parts:0,last:tickCount,belief:'Témoins',blessings:0};}
function horizonEconomy(){
 for(const v of villages){if(!v.alive)continue;const k=kingdoms[v.kingdomId];if(!k?.alive)continue;const h=horizonVillage(v),bs=villageBuildings(v),people=villagePeople(v);if(!people.length)continue;
  let water=0,forest=0,mineral=0;for(let y=Math.max(1,v.y-8);y<Math.min(GRID_H-1,v.y+8);y++)for(let x=Math.max(1,v.x-8);x<Math.min(GRID_W-1,v.x+8);x++){const i=y*GRID_W+x;water+=terrain[i]<=1;forest+=terrain[i]===T_FOREST;mineral+=[PROP_IRON,PROP_GOLD,PROP_STONE].includes(props[i]);}
  const identity=k.atWarWith.size?'Citadelle':water>45?'Marins':mineral>8?'Mineurs':forest>65?'Sylvicoles':h.blessings>1?'Cité sacrée':'Cultivateurs';
  if(identity!==h.identity){h.identity=identity;tellWorld('Une culture se dessine',v.name+' devient une communauté de '+identity.toLowerCase()+'.',v.x,v.y);}
  if(identity==='Marins')k.food+=3;if(identity==='Sylvicoles')k.wood+=2;if(identity==='Cultivateurs')k.food+=2;
  const workers=Math.max(1,Math.floor(people.length/6));
  if(bs.some(b=>b.type==='mine')||identity==='Mineurs'){
   for(let j=0;j<workers;j++){let tile=-1;for(let t=0;t<40;t++){const x=kwClamp(v.x+Math.floor(worldRandom()*18-9),1,GRID_W-2),y=kwClamp(v.y+Math.floor(worldRandom()*18-9),1,GRID_H-2),i=y*GRID_W+x;if(props[i]===PROP_IRON){tile=i;break;}}
    if(tile>=0){props[tile]=PROP_NONE;h.ore+=5;drawTileToBuffer(tile%GRID_W,Math.floor(tile/GRID_W));}}
  }
  if(bs.some(b=>b.type==='workshop'&&!b.construction)&&h.ore>=2&&k.wood>=1){h.ore-=2;k.wood--;h.metal+=2;}
  if(bs.some(b=>b.invention==='automaton'&&!b.construction)&&h.metal>=2){h.metal-=2;h.parts+=2;}
  // Physical deliveries: stocks are debited on departure and credited on arrival.
  if(!h.delivery&&h.metal>12){const other=villages.find(n=>n.alive&&n.id!==v.id&&!k.atWarWith.has(n.kingdomId)&&horizonVillage(n).metal<4);if(other){h.metal-=4;h.delivery={to:other.id,x:v.x,y:v.y,amount:4,started:tickCount};}}
 }
}
const horizonInventions=updateInventions;
updateInventions=function(){
 const withheld=[];
 for(const b of buildings)if(b.invention==='automaton'&&!b.ruined&&!b.construction){const v=villages.find(v=>v.id===b.villageId);if(!v)continue;const h=horizonVillage(v);if(h.parts<2){withheld.push([b,b.lastProduction]);b.lastProduction=tickCount;}else{const before=units.length;b.pendingParts=before;}}
 horizonInventions();
 for(const [b,last] of withheld)b.lastProduction=last;
 for(const b of buildings)if(b.pendingParts!=null){if(units.length>b.pendingParts){const v=villages.find(v=>v.id===b.villageId);if(v)horizonVillage(v).parts=Math.max(0,horizonVillage(v).parts-2);}delete b.pendingParts;}
};
function horizonDeliveries(){for(const v of villages){const h=v.horizons,d=h?.delivery;if(!d)continue;const to=villages.find(n=>n.id===d.to&&n.alive);if(!to||kingdoms[v.kingdomId]?.atWarWith.has(to.kingdomId)){h.metal+=d.amount;h.delivery=null;continue;}const dx=to.x-d.x,dy=to.y-d.y,l=Math.hypot(dx,dy);if(l<1){horizonVillage(to).metal+=d.amount;kingdoms[v.kingdomId].gold+=2;h.delivery=null;kwStats.trades++;}else{d.x+=dx/l*.06;d.y+=dy/l*.06;}}}
const horizonBless=grantGreatBlessing;
grantGreatBlessing=function(){horizonBless();const g=getKarim();if(!g)return;for(const v of villages)if(v.alive&&Math.hypot(v.x-g.x,v.y-g.y)<22){const h=horizonVillage(v);h.blessings++;h.belief=['elf','sylvan'].includes(v.culture)?'Gardien de la vie':v.culture==='automaton'?'Source de lumière':'Protecteur des foyers';tellWorld('Une croyance prend racine',v.name+' vénère KARIM comme « '+h.belief+' ».',v.x,v.y);}}
const horizonStep=stepSimulation;
stepSimulation=function(){horizonStep();horizonDeliveries();if(tickCount%300===0)horizonEconomy();
 if(tickCount%150===0&&worldLaws.natureGrowth){for(let j=0;j<60;j++){const i=Math.floor(worldRandom()*terrain.length);if(fireTimer[i]||scarCells.has(i)||terrain[i]<=1)continue;const x=i%GRID_W,y=Math.floor(i/GRID_W);if(buildings.some(b=>!b.ruined&&Math.hypot(b.x-x,b.y-y)<3))continue;
  if(forage[i]<1&&terrain[i]===T_GRASS){terrain[i]=T_SAVANNA;props[i]=PROP_NONE;drawTileToBuffer(x,y);}else if(forage[i]>18&&terrain[i]===T_GRASS&&props[i]===PROP_OAK_TREE&&worldRandom()<.15){terrain[i]=T_FOREST;drawTileToBuffer(x,y);}else if(terrain[i]===T_SAVANNA&&forage[i]>14&&worldWeather.droughtUntil<tickCount){terrain[i]=T_GRASS;drawTileToBuffer(x,y);}}
 }
};
const horizonDraw=drawExpansionWorld;
drawExpansionWorld=function(){horizonDraw();for(const v of villages){const h=v.horizons;if(!h)continue;ctx.fillStyle='#bbddcf';ctx.font='8px Montserrat';ctx.textAlign='center';ctx.fillText(h.identity,v.x*TILE_SIZE,v.y*TILE_SIZE-72);if(h.delivery){ctx.fillStyle='#e7bc69';ctx.fillRect(h.delivery.x*TILE_SIZE-3,h.delivery.y*TILE_SIZE-4,6,5);}}};
const horizonInspect=updateVillageInspector;
updateVillageInspector=function(){horizonInspect();if(!selectedVillage)return;const h=horizonVillage(selectedVillage),el=document.createElement('div');el.className='kw-brain';el.textContent=h.identity+' · KARIM : '+h.belief+' · Minerai '+Math.floor(h.ore)+' → métal '+Math.floor(h.metal)+' → pièces '+Math.floor(h.parts)+(h.delivery?' · Livraison en route':'');document.getElementById('villagePanel').appendChild(el);};
