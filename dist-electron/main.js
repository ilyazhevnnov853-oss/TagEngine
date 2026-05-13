import { app, BrowserWindow } from "electron";
import path from "path";
import fs from "fs";
import { PrismaClient } from "@prisma/client";
import { fileURLToPath } from "url";
const __filename$1 = fileURLToPath(import.meta.url);
const __dirname$1 = path.dirname(__filename$1);
let mainWindow = null;
let prisma;
const dbDir = app.isPackaged ? path.join(app.getPath("userData"), "Database") : "C:\\Temp\\TagEngine";
const dbPath = path.join(dbDir, "database.sqlite");
function initDatabase() {
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const qePath = path.join(__dirname$1, "../node_modules/@prisma/client");
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.join(qePath, "query_engine-windows.dll.node");
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`
      }
    }
  });
  console.log("Database initialized at:", dbPath);
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname$1, "../dist/index.html"));
  }
}
app.whenReady().then(() => {
  initDatabase();
  createWindow();
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
app.on("before-quit", async () => {
  if (prisma) {
    await prisma.$disconnect();
  }
});
