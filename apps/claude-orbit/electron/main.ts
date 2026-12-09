import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import { spawn, execSync, ChildProcess } from 'child_process';

interface PtySession {
  process: ChildProcess;
  id: string;
}

const sessions = new Map<string, PtySession>();
let mainWindow: BrowserWindow | null = null;

function detectClaude(): { found: boolean; path?: string; version?: string } {
  try {
    const claudePath = execSync('which claude', { encoding: 'utf-8' }).trim();
    const version = execSync('claude --version', { encoding: 'utf-8' }).trim();
    return { found: true, path: claudePath, version };
  } catch {
    return { found: false };
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1024,
    minHeight: 700,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0B0E10',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function setupIPC(): void {
  ipcMain.handle('claude:detect', () => detectClaude());

  ipcMain.handle('app:info', () => ({
    platform: process.platform,
    arch: process.arch,
    electronVersion: process.versions.electron,
    nodeVersion: process.versions.node,
    appVersion: app.getVersion(),
  }));

  ipcMain.handle('terminal:create', (_event, opts: { id: string; cwd?: string; command?: string }) => {
    const { id, cwd, command } = opts;

    if (sessions.has(id)) {
      return { success: false, error: 'Session already exists' };
    }

    const claudeInfo = detectClaude();
    if (!claudeInfo.found || !claudeInfo.path) {
      return { success: false, error: 'Claude Code CLI not found' };
    }

    const args = command ? ['-c', command] : [];
    const shell_path = process.env.SHELL || '/bin/zsh';
    const child = spawn(shell_path, args.length ? args : ['-l'], {
      cwd: cwd || process.env.HOME,
      env: {
        ...process.env,
        TERM: 'xterm-256color',
        COLORTERM: 'truecolor',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const session: PtySession = { process: child, id };
    sessions.set(id, session);

    child.stdout?.on('data', (data: Buffer) => {
      mainWindow?.webContents.send('terminal:output', { id, data: data.toString() });
    });

    child.stderr?.on('data', (data: Buffer) => {
      mainWindow?.webContents.send('terminal:output', { id, data: data.toString() });
    });

    child.on('exit', (code: number | null) => {
      sessions.delete(id);
      mainWindow?.webContents.send('terminal:exit', { id, code });
    });

    return { success: true, pid: child.pid };
  });

  ipcMain.on('terminal:data', (_event, { id, data }: { id: string; data: string }) => {
    const session = sessions.get(id);
    if (session?.process.stdin?.writable) {
      session.process.stdin.write(data);
    }
  });

  ipcMain.on('terminal:resize', (_event, { id: _id, cols: _cols, rows: _rows }: { id: string; cols: number; rows: number }) => {
    // With node-pty this would call session.process.resize(cols, rows)
    // With plain child_process, terminal size is communicated differently
  });

  ipcMain.handle('terminal:close', (_event, { id }: { id: string }) => {
    const session = sessions.get(id);
    if (session) {
      session.process.kill();
      sessions.delete(id);
    }
    return { success: true };
  });

  ipcMain.handle('settings:get', () => {
    // Settings are managed in renderer via localStorage for now
    return {};
  });

  ipcMain.handle('session:list', () => {
    return Array.from(sessions.entries()).map(([id, s]) => ({
      id,
      pid: s.process.pid,
      running: !s.process.killed,
    }));
  });

  ipcMain.on('window:minimize', () => mainWindow?.minimize());
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.on('window:close', () => mainWindow?.close());
}

app.whenReady().then(() => {
  setupIPC();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  for (const [, session] of sessions) {
    session.process.kill();
  }
  sessions.clear();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
