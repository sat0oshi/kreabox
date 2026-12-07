/* Presentation of simulation state. PNG assets remain local and unmodified. */
const atlasImages={};for(const [id,src] of Object.entries(ATLAS_SPRITES)){const im=new Image();im.src=src;atlasImages[id]=im;}
function unitAtlas(u){let id=u.type;if(u.type==='human'&&u.role==='soldier')id=u.militaryClass==='archer'?'archer':'knight';if(u.type==='automaton'&&u.role==='soldier')id='robot_soldier';return atlasImages[id];}
const livingDrawUnit=drawKreaworldUnit;
drawKreaworldUnit=function(u){
 if(u.type==='karim')return livingDrawUnit(u);
 const im=unitAtlas(u);if(!im?.complete||!im.naturalWidth)return livingDrawUnit(u);
 const x=u.x*TILE_SIZE,y=u.y*TILE_SIZE,young=isWild(u)?tickCount<(u.wild?.matureAt||0):u.category==='civ'&&u.age<16;
 const size=(u.category==='civ'?21:['golem','treant'].includes(u.type)?28:19)*(young?.7:1)*(u.traits.has('giant')?1.3:1);
 const moving=u.moving,bob=moving?Math.abs(Math.sin((tickCount+u.animOffset)*.2))*1.3:Math.sin((tickCount+u.animOffset)*.04)*.25;
 ctx.save();ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x,y+2,size*.28,2,0,0,Math.PI*2);ctx.fill();
 if(u.embarked){ctx.fillStyle='#866449';ctx.beginPath();ctx.moveTo(x-10,y);ctx.lineTo(x+10,y);ctx.lineTo(x+6,y+5);ctx.lineTo(x-6,y+5);ctx.closePath();ctx.fill();ctx.fillStyle='#e7ddbe';ctx.fillRect(x,y-19,1,18);ctx.fillRect(x+1,y-18,8,7);}
 ctx.translate(x,y-bob);ctx.scale(u.facing<0?-1:1,1);ctx.imageSmoothingEnabled=false;
 if(u.attackUntil>tickCount)ctx.rotate(-.13);if(u.hurtUntil>tickCount)ctx.globalAlpha=.55;
 ctx.drawImage(im,-size/2,-size+3,size,size);ctx.restore();
 if(u.category==='civ'){ctx.fillStyle=kingdoms[u.kingdomId]?.color||'#c8b477';ctx.fillRect(x-4,y+3,8,2);if(u.isKing){ctx.fillStyle='#ffda73';ctx.fillRect(x-3,y-size-2,6,2);ctx.fillRect(x-3,y-size-4,1,2);ctx.fillRect(x,y-size-4,1,2);ctx.fillRect(x+2,y-size-4,1,2);}}
 if(u.hp<u.maxHp||selectedUnit===u){ctx.fillStyle='#111b24';ctx.fillRect(x-9,y-size-6,18,3);ctx.fillStyle=u.hp<u.maxHp*.3?'#f16d68':'#8de0a5';ctx.fillRect(x-9,y-size-6,18*Math.max(0,u.hp/u.maxHp),2);}
 if(selectedUnit===u){ctx.strokeStyle='#f6d38a';ctx.lineWidth=1;ctx.strokeRect(x-size/2-2,y-size-2,size+4,size+7);}
 if(u.attackUntil>tickCount){ctx.strokeStyle=u.militaryClass==='archer'?'#d7dce8':'#ffe4aa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+u.facing*7,y-8,8,-1.3,.8);ctx.stroke();}
 if(u.migration){ctx.fillStyle='#d5e9ef';ctx.fillRect(x-7,y-11,4,6);}
 return true;
};
const livingDrawBuilding=drawSpecialBuilding;
drawSpecialBuilding=function(b,x,y,k,snow){
 const result=livingDrawBuilding(b,x,y,k,snow);
 if(b.invention&&!b.ruined){const spec=INVENTIONS[b.invention],im=atlasImages[spec?.asset];
  if(im?.complete&&im.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,x-10,y-37,30,30);}
  if(!b.construction){ctx.strokeStyle=cultureOf(villages.find(v=>v.id===b.villageId)).accent;ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+5,y+4,12+Math.sin(tickCount*.05)*1.5,0,Math.PI*2);ctx.stroke();}
 }
 return result;
};
const livingDrawWorld=drawExpansionWorld;
drawExpansionWorld=function(){
 livingDrawWorld();
 for(const s of living.sites){const im=atlasImages[s.kind==='ore'?'crystal':s.kind==='relic'?'beacon':null];if(im?.complete&&im.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,s.x*TILE_SIZE-10,s.y*TILE_SIZE-20,20,20);}if(s.kind==='holy'){ctx.strokeStyle='#ead296';ctx.lineWidth=1;ctx.beginPath();ctx.arc(s.x*TILE_SIZE,s.y*TILE_SIZE,12,0,Math.PI*2);ctx.stroke();}}
 for(const [id,p] of warPlans){const home=villages.find(v=>v.id===p.home),dest=villages.find(v=>v.id===p.target);if(!home||!dest)continue;
  ctx.save();ctx.strokeStyle=(kingdoms[id]?.color||'#e8be73')+'80';ctx.lineWidth=1;ctx.setLineDash([4,7]);ctx.beginPath();ctx.moveTo(home.x*TILE_SIZE,home.y*TILE_SIZE);ctx.lineTo(dest.x*TILE_SIZE,dest.y*TILE_SIZE);ctx.stroke();ctx.restore();
 }
};
const livingInspector=updateInspectorUI;
updateInspectorUI=function(){
 livingInspector();const u=selectedUnit;if(!u||u.type==='karim')return;
 const im=unitAtlas(u),pc=document.getElementById('inspPortraitCanvas');if(im?.complete&&im.naturalWidth&&pc){const c=pc.getContext('2d');c.clearRect(0,0,pc.width,pc.height);c.imageSmoothingEnabled=false;c.drawImage(im,0,0,pc.width,pc.height);}
 const panel=document.getElementById('personalityPanel');if(!panel)return;
 if(isWild(u)){ensureEcology(u);const w=u.wild;panel.hidden=false;panel.innerHTML='<h3>Cycle de vie</h3><p>'+escapeHtml(u.task)+'</p><p>Nourriture '+Math.round(w.hunger)+' % · Repos '+Math.round(w.energy)+' %<br>'+ (tickCount<w.matureAt?'Juvénile':'Adulte')+' · '+(w.sex==='F'?'Femelle':'Mâle')+'<br>Âge biologique : '+Math.floor((tickCount-w.bornAt)/1800)+' min de simulation<br>Réserve du sol : '+Math.round(forage[tileAt(u.x,u.y)])+'<br>'+(w.diseaseUntil>tickCount?'Malade : fragilisé par la promiscuité':'État sanitaire : sain')+'</p>';}
 else if(u.category==='civ')panel.insertAdjacentHTML('beforeend','<div class="kw-brain">Moral au combat : '+Math.round(u.morale??75)+' %<br>'+escapeHtml(u.role==='soldier'?(u.militaryClass==='archer'?'Archer : soutien à distance':'Infanterie : défense et assaut'):'Vie civile')+(u.origin?'<br>'+escapeHtml(u.origin):'')+'</div>');
};
const livingVillageInspector=updateVillageInspector;
updateVillageInspector=function(){livingVillageInspector();const v=selectedVillage;if(!v)return;const box=document.createElement('div');box.className='kw-brain';const inventions=buildings.filter(b=>b.villageId===v.id&&b.invention&&!b.ruined);box.innerHTML='<h3>Histoire et inventions</h3>'+inventions.map(b=>'<p>'+escapeHtml(INVENTIONS[b.invention].name)+(b.construction?' · en chantier':' · en service')+'<br>'+escapeHtml(INVENTIONS[b.invention].effect)+'</p>').join('')+(inventions.length?'':'<p>Ce peuple peut découvrir une construction propre à sa culture.</p>')+(v.occupation?'<p>Village occupé : un mauvais traitement peut provoquer une révolte.</p>':'');document.getElementById('villagePanel').appendChild(box);};

function setLivingIntensity(value){living.intensity=Number(value);living.nextEvent=tickCount+600+Math.floor(worldRandom()*900);refreshLivingPanel();notify(['Événements spontanés désactivés. La simulation continue.','Monde vivant : des surprises espacées, liées au contexte.','Monde agité : événements plus fréquents.'][living.intensity]);}
function refreshLivingPanel(){
 const el=document.getElementById('livingSummary');if(!el)return;
 const animals=units.filter(u=>isWild(u)&&u.hp>0).length,warCount=kingdoms.reduce((n,k)=>n+k.atWarWith.size,0)/2;
 el.innerHTML='<strong>MONDE '+['OBSERVÉ','VIVANT','AGITÉ'][living.intensity]+'</strong><span>'+animals+' animaux · '+Math.floor(warCount)+' guerre(s)</span><small>'+living.stats.births+' naissances animales · '+living.stats.oldAge+' morts de vieillesse · '+living.stats.starvation+' de faim</small>'+(living.demo?'<small class="kw-demo-label">DÉMONSTRATION : époques préparées · Guerres '+(worldLaws.diplomacy?'activées':'désactivées')+'</small>':'');
 const select=document.getElementById('livingIntensity');if(select)select.value=String(living.intensity);
}
function showLivingDialog(){
 refreshLivingPanel();const rows=document.getElementById('livingStories');rows.innerHTML='';
 for(const s of living.stories){const b=document.createElement('button');b.className='kw-story';const title=document.createElement('strong'),p=document.createElement('span');title.textContent=s.title;p.textContent=s.text;b.append(title,p);if(Number.isFinite(s.x)&&Number.isFinite(s.y)){b.onclick=()=>{followTarget=null;cam.x=s.x*TILE_SIZE;cam.y=s.y*TILE_SIZE;document.getElementById('livingDialog').close();};}else b.disabled=true;rows.appendChild(b);}
 if(!living.stories.length)rows.textContent='L’histoire commence. Laissez le temps avancer : les événements dépendent des peuples, de leurs ressources et de leurs découvertes.';
 document.getElementById('livingDialog').showModal();
}
function setLivingDiplomacy(){worldLaws.diplomacy=!worldLaws.diplomacy;document.getElementById('livingDiplomacy').textContent='Guerres spontanées : '+(worldLaws.diplomacy?'OUI':'NON');refreshLivingPanel();}
const livingShowcase=makeShowcase;
makeShowcase=function(){livingShowcase();living.demo=true;worldLaws.diplomacy=true;living.nextEvent=tickCount+450;refreshLivingPanel();notify('Démonstration : les villes sont préparées. Les guerres et les événements restent actifs.');};
// Every spawnable species is exposed in the bottom toolbar as well as the Grimoire.
for(const [id,a] of Object.entries(UNIT_ARCHETYPES)){
 if(id==='karim')continue;const category=a.category==='civ'?'civs':'creatures';
 if(!TOOL_CATEGORIES[category].some(t=>['spawn_'+id,'kw_spawn_'+id,'civ_'+id,'mob_'+id].includes(t.id)))TOOL_CATEGORIES[category].push({id:'kw_spawn_'+id,name:a.name,icon:a.category==='civ'?'🏘️':SPECIES_BEHAVIOR[id]?.icon||'🐾',desc:CULTURES[id]?.style||'Placer cette espèce sur la carte.'});
}
const livingRenderCodex=renderCodex;
renderCodex=function(){livingRenderCodex();const cards=document.querySelectorAll('#codexGrid .kw-card');for(const b of cards){const name=b.querySelector('strong')?.textContent,id=Object.entries(UNIT_ARCHETYPES).find(([id,a])=>a.name===name||CULTURES[id]?.name===name)?.[0];if(id&&ATLAS_SPRITES[id]){const span=b.querySelector('span');span.innerHTML='<img class="kw-atlas-icon" src="'+ATLAS_SPRITES[id]+'" alt="">';}}};
const livingLoad=window.onload;
window.onload=function(){
 livingLoad();const quick=document.querySelector('.kw-quick'),button=document.createElement('button');button.textContent='✧ Monde vivant';button.onclick=showLivingDialog;quick.appendChild(button);
 const block=document.createElement('button');block.id='livingSummary';block.className='kw-living-summary';block.onclick=showLivingDialog;quick.after(block);
 document.getElementById('livingDiplomacy').textContent='Guerres spontanées : '+(worldLaws.diplomacy?'OUI':'NON');refreshLivingPanel();
 setInterval(refreshLivingPanel,1500);
};
