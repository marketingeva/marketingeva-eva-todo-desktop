// Brug tussen de hub-pagina en de desktop-app. De hub leest window.evaDesktop.
const { contextBridge, ipcRenderer } = require('electron')

let info = { shortcut: undefined, version: undefined, frameless: false }
try { info = ipcRenderer.sendSync('eva:info') || info } catch { /* niet fataal */ }

contextBridge.exposeInMainWorld('evaDesktop', {
  closeQuickAdd: () => ipcRenderer.send('eva:close-quick'),
  openInBrowser: (url) => ipcRenderer.send('eva:open-browser', String(url)),
  shortcut: info.shortcut,
  version: info.version,
  // Vanaf 1.1: Instellingen → Desktop in de hub (sneltoetsen, menubalk, Dock, opstarten).
  // Vanaf 1.2 (Mac): venster zonder titelbalk; de hub zet dan zelf een sleepstrook bovenin.
  // Vanaf 1.4: snel-toevoegen-venster groeit mee met open keuzelijsten.
  // Vanaf 1.8: showMain (venster naar voren bij een klik op een melding).
  capabilities: ['settings', 'quick-resize', 'show-main', 'eiland-venster', 'eiland-altijd', ...(info.frameless ? ['frameless'] : [])],
  getSettings: () => ipcRenderer.sendSync('eva:get-settings'),
  setSettings: (changes) => ipcRenderer.invoke('eva:set-settings', changes),
  resizeQuickAdd: (height) => ipcRenderer.send('eva:quick-size', Number(height)),
  // Vanaf 1.8: melding van Claude aangeklikt → hoofdvenster tonen.
  showMain: () => ipcRenderer.send('eva:show-main'),
  // Vanaf 1.8: los eiland midden bovenin (venster /todo/eiland).
  eilandHoogte: (hoogte) => ipcRenderer.send('eva:eiland', Number(hoogte) || 0),
  eilandFocus: () => ipcRenderer.send('eva:eiland-focus'),
  openInMain: (pad) => ipcRenderer.send('eva:open-in-main', String(pad)),
})

// Hoofdvenster verversen na snel toevoegen in het kleine venster.
ipcRenderer.on('eva:refresh', () => window.dispatchEvent(new Event('eva:refresh')))
// Vanaf 1.8: het losse eiland opent een taak in het hoofdvenster.
ipcRenderer.on('eva:navigate', (_event, pad) => window.dispatchEvent(new CustomEvent('eva:navigate', { detail: String(pad) })))
