const { app, BrowserWindow } = require('electron');

const { SerialPort } = require('serialport');

function createWindow() {
  const win = new BrowserWindow({
    width: 400,
    height: 300,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  win.loadFile('index.html');
}

app.whenReady().then(async () => {
  createWindow();

  const targetPath = process.env.SERIAL_PORT || 'COM5';
  console.log('[serial] Attempting to open', targetPath);

  try {
    try {
      const ports = await SerialPort.list();
      console.log('[serial] Available ports:', ports.map(p => p.path).join(', ') || '(none)');
    } catch (listErr) {
      console.warn('[serial] Could not list ports:', listErr.message);
    }

    const port = new SerialPort({ path: targetPath, baudRate: 9600, autoOpen: false });

    port.on('open', () => {
      console.log(`[serial] Port opened: ${targetPath}`);
      port.write('ping', (err) => {
        if (err) {
          console.error('[serial] Write error:', err.message);
        } else {
          console.log('[serial] Ping sent');
        }
      });
    });

    port.on('error', (err) => {
      console.error('[serial] Port error:', err.message);
    });

    port.open((err) => {
      if (err) {
        console.error('[serial] Failed to open port:', err.message);
      }
    });
  } catch (e) {
    console.error('[serial] Unexpected failure setting up serial port:', e);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
