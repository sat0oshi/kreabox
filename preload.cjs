const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('kreaworldDesktop',{brainStatus:()=>ipcRenderer.invoke('brain:status'),brainDecide:state=>ipcRenderer.invoke('brain:decide',state),exportWorld:raw=>ipcRenderer.invoke('world:export',raw),importWorld:()=>ipcRenderer.invoke('world:import'),autosave:raw=>ipcRenderer.invoke('world:autosave',raw)});
