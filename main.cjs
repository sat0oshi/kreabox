const {app,BrowserWindow,Menu,dialog,ipcMain,protocol,net}=require('electron');
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
app.setName('KREABOX');app.setPath('userData',path.join(app.getPath('appData'),'KREAWORLD'));app.setAppUserModelId('fr.krea.kreaworld');
protocol.registerSchemesAsPrivileged([{scheme:'kreaworld',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const profileArg=process.argv.find(a=>a.startsWith('--profile='));if(profileArg)app.setPath('userData',path.resolve(profileArg.slice(10)));
const appDir=path.join(__dirname,'app');let win;
const allowed=event=>{if(!event.senderFrame?.url.startsWith('kreaworld://game/'))throw Error('Source non autorisée.');};
function checkedWorld(raw){if(typeof raw!=='string'||Buffer.byteLength(raw)>16000000)throw Error('Sauvegarde trop volumineuse.');const data=JSON.parse(raw);if(!['KREAWORLD','KREABOX-HD'].includes(data.format)||data.version!==2)throw Error('Format de monde incorrect.');return raw;}
const brainService=require('./brain-service.cjs');
const {OwnedAI}=require('./owned-ai.cjs');
brainService.configureEndpoint(null);
// AI engine lookup, in order:
// 1. Portable release: IA/runtime + IA/models next to the KREABOX-Portable folder.
// 2. Source checkout: ai/runtime + ai/models inside this folder (optional).
// 3. An Ollama server already running on this machine (KREABOX_OLLAMA_URL, default http://127.0.0.1:11434).
const exe=process.platform==='win32'?'ollama.exe':'ollama';
const bundle=path.resolve(path.dirname(process.execPath),'..');
const aiLayouts=[path.join(bundle,'IA'),path.join(__dirname,'ai')].map(dir=>({runtime:path.join(dir,'runtime',exe),models:path.join(dir,'models')}));
const ownedLayout=aiLayouts.find(l=>fs.existsSync(l.runtime));
const ownedAI=ownedLayout?new OwnedAI({...ownedLayout,model:brainService.MODEL,onEndpoint:brainService.configureEndpoint}):null;
async function useExternalOllama(){const url=(process.env.KREABOX_OLLAMA_URL||'http://127.0.0.1:11434').replace(/\/+$/,'');try{const r=await fetch(url+'/api/tags',{signal:AbortSignal.timeout(2000)});if(!r.ok)throw Error();brainService.configureEndpoint(url);}catch{throw Error('Aucun moteur IA trouvé. Lancez Ollama (ollama serve) puis « ollama pull '+brainService.MODEL+' », ou utilisez la version portable.');}}
let aiReady=Promise.resolve(),aiError=null,closing=false,closed=false;
app.on('before-quit',event=>{if(closed)return;event.preventDefault();if(closing)return;closing=true;brainService.configureEndpoint(null);(ownedAI?ownedAI.stop():Promise.resolve()).catch(()=>{}).finally(()=>{closed=true;app.quit();});});
app.whenReady().then(()=>{
 if(process.argv.includes('--with-ai'))aiReady=(ownedAI?ownedAI.start():useExternalOllama()).catch(e=>{aiError=e.message;});
 ipcMain.handle('brain:status',async event=>{allowed(event);await aiReady;if(aiError)throw Error(aiError);return brainService.status();});
 ipcMain.handle('brain:decide',async(event,state)=>{allowed(event);await aiReady;if(aiError)throw Error(aiError);return brainService.decide(state);});
 protocol.handle('kreaworld',request=>{const url=new URL(request.url);if(url.hostname!=='game')return new Response('Not found',{status:404});const file=path.resolve(appDir,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(appDir+path.sep))return new Response('Forbidden',{status:403});return net.fetch(pathToFileURL(file).toString());});
 win=new BrowserWindow({width:1440,height:940,minWidth:1000,minHeight:720,title:'KREABOX V2.3',backgroundColor:'#101923',icon:path.join(__dirname,'kreaworld.ico'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('kreaworld://game/'))e.preventDefault();});
 win.webContents.session.setPermissionRequestHandler((_web,_permission,callback)=>callback(false));
 win.webContents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'KREABOX V2',submenu:[{label:'Plein écran',accelerator:'F11',click:()=>win.setFullScreen(!win.isFullScreen())},{type:'separator'},{label:'Quitter',accelerator:'Alt+F4',role:'quit'}]},{label:'Cerveau du royaume',click:()=>win.webContents.executeJavaScript('showBrain()')},{label:'Affichage',submenu:[{role:'resetZoom',label:'Taille normale'},{role:'zoomIn',label:'Agrandir l’interface'},{role:'zoomOut',label:'Réduire l’interface'}]}]));
 const saves=path.join(app.getPath('userData'),'saves');fs.mkdirSync(saves,{recursive:true});
 const oldSave=path.join(saves,'autosave.kreaworld.json'),backup=path.join(saves,'avant-v2.3.kreaworld.json');if(fs.existsSync(oldSave)&&!fs.existsSync(backup))fs.copyFileSync(oldSave,backup);
 ipcMain.handle('world:autosave',(event,raw)=>{allowed(event);checkedWorld(raw);const tmp=path.join(saves,'autosave.tmp');fs.writeFileSync(tmp,raw,'utf8');fs.renameSync(tmp,path.join(saves,'autosave.kreaworld.json'));return true;});
 ipcMain.handle('world:export',async(event,raw)=>{allowed(event);checkedWorld(raw);const {canceled,filePath}=await dialog.showSaveDialog(win,{title:'Exporter ce monde',defaultPath:path.join(app.getPath('documents'),'Mon monde.kreaworld.json'),filters:[{name:'Monde KREAWORLD',extensions:['json']}]});if(canceled)return false;fs.writeFileSync(filePath,raw,'utf8');return true;});
 ipcMain.handle('world:import',async(event)=>{allowed(event);const {canceled,filePaths}=await dialog.showOpenDialog(win,{title:'Importer un monde KREAWORLD',properties:['openFile'],filters:[{name:'Monde KREAWORLD ou KREABOX HD',extensions:['json']}]});if(canceled)return null;const file=filePaths[0];if(fs.statSync(file).size>16000000)throw Error('Fichier trop volumineux.');return checkedWorld(fs.readFileSync(file,'utf8'));});
 win.webContents.on('console-message',(_event,level,message)=>{if(level>=2)fs.appendFileSync(path.join(app.getPath('userData'),'diagnostic.log'),new Date().toISOString()+' '+message+'\n');});
 win.loadURL('kreaworld://game/index.html');
});
app.on('window-all-closed',()=>app.quit());
