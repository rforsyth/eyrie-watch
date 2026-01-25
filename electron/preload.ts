import { contextBridge, ipcRenderer } from 'electron';

console.log('=== PRELOAD SCRIPT STARTING ===');
console.log('contextBridge available:', !!contextBridge);
console.log('ipcRenderer available:', !!ipcRenderer);

try {
  // Expose protected methods that allow the renderer process to use
  // the ipcRenderer without exposing the entire object
  contextBridge.exposeInMainWorld('electronAPI', {
    import: {
      selectFile: () => ipcRenderer.invoke('import:selectFile'),
      importFile: (filePath: string, dataType: string) =>
        ipcRenderer.invoke('import:importFile', filePath, dataType),
      importReferenceData: (dataType: string) =>
        ipcRenderer.invoke('import:importReferenceData', dataType),
      getHistory: () => ipcRenderer.invoke('import:getHistory'),
      getDataFreshness: () => ipcRenderer.invoke('import:getDataFreshness'),
    },
    scouts: {
      getAll: () => ipcRenderer.invoke('scouts:getAll'),
      getById: (id: string) => ipcRenderer.invoke('scouts:getById', id),
      getDetails: (id: string) => ipcRenderer.invoke('scouts:getDetails', id),
    },
    meritBadges: {
      getForScout: (scoutId: string) => ipcRenderer.invoke('meritBadges:getForScout', scoutId),
      getRequirements: (scoutId: string, badgeName: string) =>
        ipcRenderer.invoke('meritBadges:getRequirements', scoutId, badgeName),
    },
    export: {
      saveMarkdown: (content: string, defaultFilename: string) =>
        ipcRenderer.invoke('export:saveMarkdown', content, defaultFilename),
    },
    summary: {
      generate: (scoutId: string, detailLevel: string) =>
        ipcRenderer.invoke('summary:generate', scoutId, detailLevel),
    },
    admin: {
      clearDatabase: () => ipcRenderer.invoke('admin:clearDatabase'),
    },
  });

  console.log('=== PRELOAD SCRIPT COMPLETED SUCCESSFULLY ===');
} catch (error) {
  console.error('=== PRELOAD SCRIPT ERROR ===', error);
}
