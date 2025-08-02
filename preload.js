const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Authentication
  onAuthSuccess: (callback) => ipcRenderer.on('auth-success', (event, data) => callback(data)),
  openAuthWindow: (service) => ipcRenderer.invoke('open-auth-window', service),
  checkAuthStatus: (service) => ipcRenderer.invoke('check-auth-status', service),
  
  // Service management
  switchService: (service) => ipcRenderer.invoke('switch-service', service),
  
  // Context sharing
  shareContext: (data) => ipcRenderer.invoke('share-context', data),
  
  // Project management
  createProject: (project) => ipcRenderer.invoke('create-project', project),
  updateProject: (projectId, data) => ipcRenderer.invoke('update-project', projectId, data),
  
  // General events
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});