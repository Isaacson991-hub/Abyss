'use strict';
/* Minimal sandboxed preload for the ABYSS desktop shell.
   The game runs unchanged in the renderer; no Node APIs are exposed. */
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('AbyssDesktop', {
  platform: process.platform,
  shell: true,
  version: '1.0.0'
});
