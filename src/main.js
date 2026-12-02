const { app, BrowserWindow, ipcMain, globalShortcut, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json');

const DEFAULT_CONFIG = {
  monthlySalary: 10000,
  workStart: '09:30',
  workEnd: '19:00',
  lunchStart: '12:30',
  lunchEnd: '14:00',
  windowX: null,
  windowY: null,
  hidden: false,
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) };
    }
  } catch (e) {
    console.error('Load config failed:', e);
  }
  return { ...DEFAULT_CONFIG };
}

function saveConfig(cfg) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
  } catch (e) {
    console.error('Save config failed:', e);
  }
}

let mainWindow = null;
let tray = null;
let config = loadConfig();

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const winWidth = 240;
  const winHeight = 180;

  const x = config.windowX ?? (width - winWidth - 24);
  const y = config.windowY ?? 60;

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: false,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });

  mainWindow.on('moved', () => {
    const [nx, ny] = mainWindow.getPosition();
    config.windowX = nx;
    config.windowY = ny;
    saveConfig(config);
  });

  if (config.hidden) {
    mainWindow.hide();
  }
}

function toggleWindow() {
  if (!mainWindow) return;
  if (mainWindow.isVisible()) {
    mainWindow.hide();
    config.hidden = true;
  } else {
    mainWindow.show();
    config.hidden = false;
  }
  saveConfig(config);
}

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setTitle('💰');

  const menu = Menu.buildFromTemplate([
    { label: '显示/隐藏', click: toggleWindow, accelerator: 'Cmd+Shift+H' },
    { type: 'separator' },
    { label: `当前月薪：¥${config.monthlySalary}`, enabled: false },
    { label: '修改月薪...', click: () => mainWindow?.webContents.send('open-config') },
    { type: 'separator' },
    {
      label: '开机自启',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
    },
    { type: 'separator' },
    { label: '退出', role: 'quit' },
  ]);
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  globalShortcut.register('CommandOrControl+Shift+H', toggleWindow);

  app.setLoginItemSettings({ openAtLogin: true, openAsHidden: false });

  if (process.platform === 'darwin') {
    app.dock?.hide();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', (e) => {
  e.preventDefault();
});

ipcMain.handle('get-config', () => config);

ipcMain.handle('save-config', (_e, newCfg) => {
  config = { ...config, ...newCfg };
  saveConfig(config);
  return config;
});

ipcMain.handle('resize', (_e, { width, height }) => {
  if (!mainWindow) return;
  const [x, y] = mainWindow.getPosition();
  mainWindow.setBounds({ x, y, width, height });
});

ipcMain.handle('quit', () => {
  app.quit();
});
