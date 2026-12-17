const STORAGE_KEY_ITEMS = "gamemenu_items_v2";
const STORAGE_KEY_THEME = "gamemenu_theme_v1";
const IDB_NAME = "GameMenuWallpaperDB";
const IDB_STORE = "wallpapers";
const DEFAULT_BG = "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80";

function hexToRgba(hex, alphaPercent) {
  let c = (hex || "#10141e").replace("#", "");
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const a = Math.max(0, Math.min(100, Number(alphaPercent))) / 100;
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

// ==================== INDEXEDDB FOR UNLIMITED WALLPAPER SIZE ====================
function openWallpaperDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveWallpaperToIDB(dataOrBlob) {
  try {
    const db = await openWallpaperDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(dataOrBlob, "custom_bg");
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return false;
  }
}

async function loadWallpaperFromIDB() {
  try {
    const db = await openWallpaperDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get("custom_bg");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function clearWallpaperFromIDB() {
  try {
    const db = await openWallpaperDB();
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete("custom_bg");
  } catch {}
}

function makeBadgeIcon(label, bg1, bg2, textColor = "#ffffff") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="28" fill="url(#g)"/>
    <rect x="4" y="4" width="120" height="120" rx="24" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="3"/>
    <text x="64" y="74" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="900" font-size="${label.length > 4 ? 26 : 34}" fill="${textColor}">${label}</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const DEMO_ITEMS = [
  { id: "demo_lol", isDemo: true, name: "Liên Minh", category: "Games", path: "https://lienminh.vnggames.com", icon: makeBadgeIcon("LoL", "#091428", "#c89b3c", "#f0e6d2") },
  { id: "demo_cs2", isDemo: true, name: "CS2", category: "Games", path: "steam://rungameid/730", icon: makeBadgeIcon("CS2", "#f57c00", "#e65100") },
  { id: "demo_val", isDemo: true, name: "Valorant", category: "Games", path: "https://playvalorant.com", icon: makeBadgeIcon("VAL", "#ff4655", "#0f1923") },
  { id: "demo_dota2", isDemo: true, name: "DotA 2", category: "Games", path: "steam://rungameid/570", icon: makeBadgeIcon("DOTA", "#b71c1c", "#4a0000") },
  { id: "demo_steam", isDemo: true, name: "Steam", category: "Games", path: "steam://open/main", icon: makeBadgeIcon("STM", "#171a21", "#1b2838") },
  { id: "demo_wuwa", isDemo: true, name: "Wuthering", category: "Games", path: "https://wutheringwaves.kurogames.com", icon: makeBadgeIcon("WuWa", "#263238", "#00acc1") },
  { id: "demo_genshin", isDemo: true, name: "Genshin", category: "Games", path: "https://genshin.hoyoverse.com", icon: makeBadgeIcon("GI", "#4fc3f7", "#1976d2") },
  { id: "demo_wukong", isDemo: true, name: "BlackMyth", category: "Games", path: "steam://rungameid/2358720", icon: makeBadgeIcon("WUK", "#212121", "#cfa042") },
  { id: "demo_discord", isDemo: true, name: "Discord", category: "Chat", path: "https://discord.com/app", icon: makeBadgeIcon("DISC", "#5865F2", "#404EED") },
  { id: "demo_chrome", isDemo: true, name: "Chrome", category: "Web", path: "https://www.google.com", icon: makeBadgeIcon("CHR", "#1e88e5", "#43a047") },
  { id: "demo_zalo", isDemo: true, name: "Zalo PC", category: "Chat", path: "https://chat.zalo.me", icon: makeBadgeIcon("Zalo", "#0068ff", "#0045ad") },
  { id: "demo_vscode", isDemo: true, name: "VS Code", category: "Office", path: "https://vscode.dev", icon: makeBadgeIcon("CODE", "#007acc", "#005a9e") }
];

let currentBlobUrl = null;

let state = {
  items: [],
  activeCategory: "all",
  searchQuery: "",
  localBackend: false,
  autoStart: true,
  contextTargetId: null,
  theme: {
    bgImage: DEFAULT_BG,
    opacity: 20,
    blur: 0,
    iconSize: 48,
    textTheme: "light",
    barColor: "#10141e",
    barAlpha: 45,
    accentColor: "#38bdf8"
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  await loadState();
  applyTheme();
  renderGrid();
  bindEvents();
  await checkLocalBackend();
});

async function loadState() {
  try {
    localStorage.removeItem("gamemenu_items_v1");
    const savedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
    state.items = savedItems ? JSON.parse(savedItems) : [...DEMO_ITEMS];
  } catch {
    state.items = [...DEMO_ITEMS];
  }

  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme) {
      const parsed = JSON.parse(savedTheme);
      state.theme = {
        ...state.theme,
        ...parsed,
        iconSize: parsed.iconSize || 48,
        blur: parsed.blur !== undefined ? parsed.blur : 0,
        barColor: parsed.barColor || "#10141e",
        barAlpha: parsed.barAlpha !== undefined ? parsed.barAlpha : 45,
        accentColor: parsed.accentColor || "#38bdf8"
      };
    }
  } catch {}

  const idbWallpaper = await loadWallpaperFromIDB();
  if (idbWallpaper) {
    if (idbWallpaper instanceof Blob) {
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
      currentBlobUrl = URL.createObjectURL(idbWallpaper);
      state.theme.bgImage = currentBlobUrl;
    } else if (typeof idbWallpaper === "string") {
      state.theme.bgImage = idbWallpaper;
    }
  }
}

function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(state.items));
  } catch {}
}

function saveTheme() {
  try {
    const isExternalUrl = state.theme.bgImage && (state.theme.bgImage.startsWith("http://") || state.theme.bgImage.startsWith("https://"));
    const metaToSave = {
      opacity: state.theme.opacity,
      blur: state.theme.blur,
      iconSize: state.theme.iconSize,
      textTheme: state.theme.textTheme,
      barColor: state.theme.barColor,
      barAlpha: state.theme.barAlpha,
      accentColor: state.theme.accentColor,
      bgImage: isExternalUrl ? state.theme.bgImage : DEFAULT_BG
    };
    localStorage.setItem(STORAGE_KEY_THEME, JSON.stringify(metaToSave));
  } catch {}
}

async function checkLocalBackend() {
  try {
    const res = await fetch("/api/status", { method: "GET" });
    if (res.ok) {
      const data = await res.json();
      state.localBackend = true;
      const badge = document.getElementById("connection-badge");
      badge.textContent = "PC CONNECTED";
      badge.style.color = "#76ff03";
      updateDesktopIconsButton(data.desktopIconsVisible);
      updateStartupUI(Boolean(data.autoStart));

      const onlyDemo = state.items.length === 0 || state.items.every((x) => x.isDemo);
      if (onlyDemo) {
        await scanDesktopShortcuts(true);
      }
    }
  } catch {
    state.localBackend = false;
  }
}

function updateDesktopIconsButton(visible) {
  const btn = document.getElementById("btn-toggle-desktop-icons");
  if (!btn) return;
  const span = btn.querySelector("span");
  span.textContent = visible === false ? "Hiện Desktop" : "Ẩn Desktop";
  btn.style.borderColor = visible === false ? "#76ff03" : "rgba(255, 255, 255, 0.18)";
}

function updateStartupUI(enabled) {
  state.autoStart = enabled;
  const btn = document.getElementById("btn-toggle-startup");
  if (btn) {
    const span = btn.querySelector("span");
    span.textContent = enabled ? "Startup: BẬT" : "Startup: TẮT";
    btn.style.borderColor = enabled ? "#76ff03" : "rgba(255, 255, 255, 0.18)";
  }
  const sel = document.getElementById("startup-toggle-select");
  if (sel) {
    sel.value = enabled ? "true" : "false";
  }
}

async function setWindowsStartup(enabled) {
  if (!state.localBackend) {
    showToast("Chạy GameMenu.exe trên máy để bật/tắt khởi động cùng Windows!");
    return;
  }
  try {
    const res = await fetch("/api/set-startup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: Boolean(enabled) })
    });
    const data = await res.json();
    if (data.ok) {
      updateStartupUI(Boolean(data.autoStart));
      showToast(
        data.autoStart
          ? "Đã BẬT tự động mở GameMenu khi khởi động Windows!"
          : "Đã TẮT tự động mở GameMenu khi khởi động Windows."
      );
    }
  } catch {
    showToast("Không thể thay đổi cài đặt Startup.");
  }
}

function applyTheme() {
  const root = document.documentElement;
  if (state.theme.bgImage) {
    root.style.setProperty("--bg-image", `url("${state.theme.bgImage}")`);
  }
  root.style.setProperty("--bg-overlay-opacity", (state.theme.opacity / 100).toFixed(2));
  root.style.setProperty("--bg-blur", `${state.theme.blur}px`);
  root.style.setProperty("--icon-size", `${state.theme.iconSize || 48}px`);

  const barRgba = hexToRgba(state.theme.barColor || "#10141e", state.theme.barAlpha !== undefined ? state.theme.barAlpha : 45);
  root.style.setProperty("--bar-bg", barRgba);
  root.style.setProperty("--accent-color", state.theme.accentColor || "#38bdf8");

  document.body.classList.toggle("theme-dark-text", state.theme.textTheme === "dark");

  // Sync UI inputs
  document.getElementById("bg-opacity-slider").value = state.theme.opacity;
  document.getElementById("val-opacity").textContent = state.theme.opacity;
  document.getElementById("bg-blur-slider").value = state.theme.blur;
  document.getElementById("val-blur").textContent = state.theme.blur;
  document.getElementById("icon-size-slider").value = state.theme.iconSize || 48;
  document.getElementById("val-iconsize").textContent = state.theme.iconSize || 48;
  document.getElementById("text-theme-select").value = state.theme.textTheme;

  const barPicker = document.getElementById("bar-color-picker");
  if (barPicker) barPicker.value = state.theme.barColor || "#10141e";

  const accentPicker = document.getElementById("accent-color-picker");
  if (accentPicker) accentPicker.value = state.theme.accentColor || "#38bdf8";

  const barAlphaSlider = document.getElementById("bar-alpha-slider");
  if (barAlphaSlider) barAlphaSlider.value = state.theme.barAlpha !== undefined ? state.theme.barAlpha : 45;

  const valBarAlpha = document.getElementById("val-bar-alpha");
  if (valBarAlpha) valBarAlpha.textContent = state.theme.barAlpha !== undefined ? state.theme.barAlpha : 45;
}

function renderGrid() {
  const grid = document.getElementById("game-grid");
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = state.items.filter((item) => {
    const matchCat = state.activeCategory === "all" || item.category === state.activeCategory;
    const matchSearch = !q || item.name.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  grid.innerHTML = "";

  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "game-card";
    card.dataset.id = item.id;
    card.title = `${item.name}\n${item.path || ""}`;

    const iconWrap = document.createElement("div");
    iconWrap.className = "game-icon-wrap";

    if (item.icon) {
      const img = document.createElement("img");
      img.src = item.icon;
      img.alt = item.name;
      img.onerror = () => {
        img.src = makeBadgeIcon(item.name.slice(0, 3).toUpperCase(), "#37474f", "#263238");
      };
      iconWrap.appendChild(img);
    } else {
      const fallback = document.createElement("div");
      fallback.className = "game-icon-fallback";
      fallback.textContent = item.name.slice(0, 2).toUpperCase();
      iconWrap.appendChild(fallback);
    }

    const title = document.createElement("div");
    title.className = "game-title";
    title.textContent = item.name;

    card.appendChild(iconWrap);
    card.appendChild(title);

    card.addEventListener("click", () => launchItem(item));
    card.addEventListener("contextmenu", (e) => openContextMenu(e, item.id));

    grid.appendChild(card);
  });
}

async function launchItem(item) {
  if (!item) return;

  if (state.localBackend) {
    try {
      const res = await fetch("/api/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: item.path, name: item.name })
      });
      const data = await res.json();
      if (data.ok) {
        showToast(`Đang mở: ${item.name}`);
      } else {
        showToast(`Lỗi mở ${item.name}: ${data.error}`);
      }
      return;
    } catch {}
  }

  if (item.path && (item.path.startsWith("http://") || item.path.startsWith("https://") || item.path.includes("://"))) {
    window.open(item.path, "_blank");
    showToast(`Đang mở: ${item.name}`);
  } else {
    showToast(`Chạy GameMenu.exe trên máy để mở trực tiếp: ${item.path}`);
  }
}

async function scanDesktopShortcuts(silent = false) {
  if (!state.localBackend) {
    showToast("Hãy chạy GameMenu.exe trên máy Windows để quét Shortcut ngoài Desktop!");
    return;
  }

  if (!silent) showToast("Đang quét Desktop & trích xuất Icon HD sắc nét...");
  try {
    const res = await fetch("/api/scan-desktop", { method: "POST" });
    const data = await res.json();
    if (!data.ok) {
      showToast("Lỗi quét Desktop: " + data.error);
      return;
    }

    const customItems = state.items.filter((x) => !x.isDemo && !x.isDesktopScan);
    const scannedItems = (data.items || []).map((sc, idx) => ({
      id: "desk_" + idx + "_" + Date.now(),
      isDesktopScan: true,
      name: sc.name,
      category: sc.category || "Games",
      path: sc.path,
      icon: sc.icon || makeBadgeIcon(sc.name.slice(0, 3).toUpperCase(), "#1e88e5", "#1565c0")
    }));

    state.items = [...scannedItems, ...customItems];
    saveItems();
    renderGrid();
    showToast(`Đã cập nhật ${scannedItems.length} shortcut từ Desktop (Icon HD)!`);
  } catch {
    showToast("Không thể kết nối tới GameMenu.exe.");
  }
}

async function toggleWindowsDesktopIcons() {
  if (!state.localBackend) {
    showToast("Chạy GameMenu.exe trên máy để ẩn/hiện toàn bộ icon ngoài Desktop Windows!");
    return;
  }

  try {
    const res = await fetch("/api/toggle-desktop-icons", { method: "POST" });
    const data = await res.json();
    if (data.ok) {
      updateDesktopIconsButton(data.visible);
      showToast(
        data.visible
          ? "Đã HIỆN lại các icon ngoài màn hình Desktop (Đã lưu cài đặt)."
          : "Đã ẨN toàn bộ shortcut ngoài màn hình Desktop (Tự động giữ ẩn khi bật máy)!"
      );
    }
  } catch {
    showToast("Không thể thực hiện lệnh ẩn/hiện Desktop.");
  }
}

function openContextMenu(e, itemId) {
  e.preventDefault();
  state.contextTargetId = itemId;
  const menu = document.getElementById("context-menu");
  menu.classList.remove("hidden");

  const x = Math.min(e.clientX, window.innerWidth - 245);
  const y = Math.min(e.clientY, window.innerHeight - 165);
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
}

function bindEvents() {
  document.addEventListener("click", () => {
    document.getElementById("context-menu").classList.add("hidden");
  });

  document.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeCategory = btn.dataset.category;
      renderGrid();
    });
  });

  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    searchClear.style.display = state.searchQuery ? "block" : "none";
    renderGrid();
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    state.searchQuery = "";
    searchClear.style.display = "none";
    renderGrid();
  });

  document.getElementById("btn-scan-desktop").addEventListener("click", () => scanDesktopShortcuts(false));
  document.getElementById("btn-toggle-desktop-icons").addEventListener("click", toggleWindowsDesktopIcons);

  const startupBtn = document.getElementById("btn-toggle-startup");
  if (startupBtn) {
    startupBtn.addEventListener("click", () => {
      setWindowsStartup(!state.autoStart);
    });
  }

  const startupSel = document.getElementById("startup-toggle-select");
  if (startupSel) {
    startupSel.addEventListener("change", (e) => {
      setWindowsStartup(e.target.value === "true");
    });
  }

  document.getElementById("btn-bg-settings").addEventListener("click", () => {
    document.getElementById("modal-bg").classList.remove("hidden");
  });

  document.getElementById("btn-add-item").addEventListener("click", () => {
    openItemModal(null);
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  // Theme Color Presets
  document.querySelectorAll(".color-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme.barColor = btn.dataset.bar;
      state.theme.barAlpha = Number(btn.dataset.alpha);
      state.theme.accentColor = btn.dataset.accent;
      applyTheme();
      saveTheme();
      showToast(`Đã áp dụng chủ đề: ${btn.textContent}`);
    });
  });

  // Custom Color Pickers & Alpha Slider
  document.getElementById("bar-color-picker").addEventListener("input", (e) => {
    state.theme.barColor = e.target.value;
    applyTheme();
    saveTheme();
  });

  document.getElementById("accent-color-picker").addEventListener("input", (e) => {
    state.theme.accentColor = e.target.value;
    applyTheme();
    saveTheme();
  });

  document.getElementById("bar-alpha-slider").addEventListener("input", (e) => {
    state.theme.barAlpha = Number(e.target.value);
    applyTheme();
    saveTheme();
  });

  // Unlimited file size wallpaper picker via IndexedDB Blob + URL.createObjectURL
  document.getElementById("bg-file-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
    currentBlobUrl = URL.createObjectURL(file);
    state.theme.bgImage = currentBlobUrl;
    applyTheme();
    await saveWallpaperToIDB(file);
    saveTheme();
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    showToast(`Đã lưu hình nền mới (${sizeMb} MB)!`);
  });

  document.getElementById("btn-apply-bg-url").addEventListener("click", async () => {
    const url = document.getElementById("bg-url-input").value.trim();
    if (!url) return;
    await clearWallpaperFromIDB();
    state.theme.bgImage = url;
    applyTheme();
    saveTheme();
    showToast("Đã đổi hình nền từ URL!");
  });

  document.getElementById("btn-reset-bg").addEventListener("click", async () => {
    await clearWallpaperFromIDB();
    state.theme.bgImage = DEFAULT_BG;
    applyTheme();
    saveTheme();
    showToast("Đã khôi phục hình nền mặc định.");
  });

  document.getElementById("bg-opacity-slider").addEventListener("input", (e) => {
    state.theme.opacity = Number(e.target.value);
    applyTheme();
    saveTheme();
  });

  document.getElementById("bg-blur-slider").addEventListener("input", (e) => {
    state.theme.blur = Number(e.target.value);
    applyTheme();
    saveTheme();
  });

  document.getElementById("icon-size-slider").addEventListener("input", (e) => {
    state.theme.iconSize = Number(e.target.value);
    applyTheme();
    saveTheme();
  });

  document.getElementById("text-theme-select").addEventListener("change", (e) => {
    state.theme.textTheme = e.target.value;
    applyTheme();
    saveTheme();
  });

  document.getElementById("ctx-open").addEventListener("click", () => {
    const item = state.items.find((x) => x.id === state.contextTargetId);
    launchItem(item);
  });

  document.getElementById("ctx-edit").addEventListener("click", () => {
    const item = state.items.find((x) => x.id === state.contextTargetId);
    if (item) openItemModal(item);
  });

  document.getElementById("ctx-folder").addEventListener("click", async () => {
    const item = state.items.find((x) => x.id === state.contextTargetId);
    if (!item || !state.localBackend) {
      showToast("Tính năng mở thư mục yêu cầu chạy qua GameMenu.exe trên PC.");
      return;
    }
    await fetch("/api/open-location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: item.path })
    });
  });

  document.getElementById("ctx-delete").addEventListener("click", () => {
    state.items = state.items.filter((x) => x.id !== state.contextTargetId);
    saveItems();
    renderGrid();
    showToast("Đã xóa mục khỏi menu.");
  });

  document.getElementById("item-icon-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("item-icon-input").value = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btn-browse-exe").addEventListener("click", async () => {
    if (!state.localBackend) {
      showToast("Chạy GameMenu.exe trên PC để chọn file trực tiếp và tự trích xuất icon!");
      return;
    }
    const res = await fetch("/api/pick-file", { method: "POST" });
    const data = await res.json();
    if (data.ok && data.path) {
      document.getElementById("item-path-input").value = data.path;
      if (!document.getElementById("item-name-input").value) {
        document.getElementById("item-name-input").value = data.name || "";
      }
      if (data.icon) {
        document.getElementById("item-icon-input").value = data.icon;
      }
    }
  });

  document.getElementById("btn-save-item").addEventListener("click", () => {
    const id = document.getElementById("item-id-input").value;
    const name = document.getElementById("item-name-input").value.trim();
    const category = document.getElementById("item-cat-input").value;
    const path = document.getElementById("item-path-input").value.trim();
    let icon = document.getElementById("item-icon-input").value.trim();

    if (!name) {
      showToast("Vui lòng nhập tên hiển thị!");
      return;
    }

    if (!icon) {
      icon = makeBadgeIcon(name.slice(0, 3).toUpperCase(), "#2563eb", "#7c3aed");
    }

    if (id) {
      const idx = state.items.findIndex((x) => x.id === id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], name, category, path, icon };
      }
    } else {
      state.items.unshift({
        id: "item_" + Date.now(),
        name,
        category,
        path,
        icon
      });
    }

    saveItems();
    renderGrid();
    document.getElementById("modal-item").classList.add("hidden");
    showToast("Đã lưu vào menu!");
  });
}

function openItemModal(item) {
  document.getElementById("modal-item-title").textContent = item ? "✏️ Chỉnh sửa Game / Ứng dụng" : "➕ Thêm Game / Ứng dụng";
  document.getElementById("item-id-input").value = item ? item.id : "";
  document.getElementById("item-name-input").value = item ? item.name : "";
  document.getElementById("item-cat-input").value = item ? item.category : "Games";
  document.getElementById("item-path-input").value = item ? item.path : "";
  document.getElementById("item-icon-input").value = item ? item.icon : "";
  document.getElementById("item-icon-file").value = "";
  document.getElementById("modal-item").classList.remove("hidden");
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, 3000);
}
