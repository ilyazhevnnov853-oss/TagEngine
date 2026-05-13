import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { fileURLToPath } from 'url';

// Настройка __dirname для ES-модулей
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let prisma: PrismaClient;

// Определяем путь к БД
const dbDir = app.isPackaged 
  ? path.join(app.getPath('userData'), 'Database')
  : 'C:\\Temp\\TagEngine';
const dbPath = path.join(dbDir, 'database.sqlite');

function initDatabase() {
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  // Указываем Prisma, где искать бинарный движок для Windows
  const qePath = path.join(__dirname, '../node_modules/@prisma/client');
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.join(qePath, 'query_engine-windows.dll.node');
  
  // Инициализируем СТАНДАРТНЫЙ клиент Prisma (БЕЗ адаптера)
  // Указываем динамический путь к файлу БД
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`
      }
    }
  });
  
  console.log('Database initialized at:', dbPath);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  initDatabase();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  if (prisma) {
    await prisma.$disconnect();
  }
});