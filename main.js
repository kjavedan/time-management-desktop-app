const { app, BrowserWindow, ipcMain, Notification } = require("electron");
const path = require("path");
const fs = require("fs");

const dataPath = path.join(app.getPath("userData"), "streak-data.json");

function loadData() {
  try {
    const raw = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    // Migrate old flat format to new multi-streak format
    if (!raw.streaks) {
      const hasOldData = Object.keys(raw).length > 0;
      return {
        streaks: hasOldData
          ? [{ id: Date.now().toString(), goal: "My Streak", days: 30, completed: raw }]
          : [],
      };
    }
    return raw;
  } catch {
    return { streaks: [] };
  }
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data));
}

ipcMain.handle("load", () => loadData());
ipcMain.handle("save", (_event, data) => saveData(data));
ipcMain.handle("notify", (_event, title, body) => {
  new Notification({ title, body, sound: "default" }).show();
});

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 660,
    height: 600,
    resizable: true,
    center: true,
    titleBarStyle: "hiddenInset",
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      backgroundThrottling: false,
    },
  });

  win.loadFile("index.html");
  win.setMenuBarVisibility(false);
});

app.on("window-all-closed", () => app.quit());
