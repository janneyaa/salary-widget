// 用 Electron 截图 icon-source.html 生成 1024x1024 PNG
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1024,
    height: 1024,
    show: false,
    transparent: true,
    frame: false,
    webPreferences: { offscreen: false },
  });

  await win.loadFile(path.join(__dirname, 'icon-source.html'));
  await new Promise(r => setTimeout(r, 500));

  const image = await win.webContents.capturePage();
  const pngBuffer = image.toPNG();
  fs.writeFileSync(path.join(__dirname, 'icon-1024.png'), pngBuffer);
  console.log('Saved icon-1024.png');

  win.destroy();
  app.quit();
});
