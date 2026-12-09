import { contextBridge, ipcRenderer } from 'electron';

const validSendChannels = [
  'terminal:data',
  'terminal:resize',
  'window:minimize',
  'window:maximize',
  'window:close',
];

const validInvokeChannels = [
  'terminal:create',
  'terminal:close',
  'claude:detect',
  'app:info',
  'settings:get',
  'session:list',
];

const validReceiveChannels = [
  'terminal:output',
  'terminal:exit',
  'event:received',
];

contextBridge.exposeInMainWorld('electronAPI', {
  send: (channel: string, data: unknown) => {
    if (validSendChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  invoke: (channel: string, data?: unknown) => {
    if (validInvokeChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
    return Promise.reject(new Error(`Invalid channel: ${channel}`));
  },
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    if (validReceiveChannels.includes(channel)) {
      const listener = (_event: Electron.IpcRendererEvent, ...args: unknown[]) => callback(...args);
      ipcRenderer.on(channel, listener);
      return () => ipcRenderer.removeListener(channel, listener);
    }
    return () => {};
  },
  platform: process.platform,
});
