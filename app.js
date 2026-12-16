const STORAGE_KEY_ITEMS = "gamemenu_items_v1";
const STORAGE_KEY_THEME = "gamemenu_theme_v1";

// Helper to generate crisp, vibrant SVG game/app icon badges when no external image is supplied
function makeBadgeIcon(label, bg1, bg2, textColor = "#ffffff") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="26" fill="url(#g)"/>
    <rect x="4" y="4" width="112" height="112" rx="22" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3"/>
    <text x="60" y="68" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="900" font-size="${label.length > 4 ? 24 : 32}" fill="${textColor}">${label}</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const DEFAULT_ITEMS = [
  { id: "lol", name: "LienMinhH", category: "Games", path: "C:\\Riot Games\\Riot Client\\RiotClientServices.exe", icon: makeBadgeIcon("LoL", "#091428", "#c89b3c", "#f0e6d2") },
  { id: "aoe2", name: "AoE2", category: "Games", path: "steam://rungameid/813780", icon: makeBadgeIcon("AoE", "#3b4252", "#88c0d0") },
  { id: "audition", name: "Audition", category: "Games", path: "https://au.vtc.vn", icon: makeBadgeIcon("AU", "#ec407a", "#8e24aa") },
  { id: "cf", name: "Dot Kich", category: "Games", path: "https://dotkich.goplay.vn", icon: makeBadgeIcon("CF", "#424242", "#d32f2f") },
  { id: "gunny", name: "Gunny", category: "Games", path: "https://gunnypc.zing.vn", icon: makeBadgeIcon("GUN", "#fbc02d", "#f57f17", "#111") },
  { id: "dota2", name: "DotA 2", category: "Games", path: "steam://rungameid/570", icon: makeBadgeIcon("DOTA", "#b71c1c", "#4a0000") },
  { id: "steam", name: "Steam", category: "Games", path: "steam://open/main", icon: makeBadgeIcon("STM", "#171a21", "#1b2838") },
  { id: "cs2", name: "CSGO / CS2", category: "Games", path: "steam://rungameid/730", icon: makeBadgeIcon("CS2", "#f57c00", "#e65100") },
  { id: "chrome", name: "GoogleChr", category: "Web", path: "https://www.google.com", icon: makeBadgeIcon("CHR", "#1e88e5", "#43a047") },
  { id: "pubg", name: "Battlegro", category: "Games", path: "steam://rungameid/578080", icon: makeBadgeIcon("PUBG", "#f9a825", "#212121") },
  { id: "discord", name: "Discord", category: "Chat", path: "https://discord.com/app", icon: makeBadgeIcon("DISC", "#5865F2", "#404EED") },
  { id: "fortnite", name: "Fortnite", category: "Games", path: "com.epicgames.launcher://apps/Fortnite?action=launch", icon: makeBadgeIcon("FN", "#1e3c72", "#2a5298") },
  { id: "fconline", name: "FIFA Onli", category: "Games", path: "https://fconline.garena.vn", icon: makeBadgeIcon("FC4", "#64dd17", "#1b5e20", "#111") },
  { id: "apex", name: "Apex Lege", category: "Games", path: "steam://rungameid/1172470", icon: makeBadgeIcon("APEX", "#d32f2f", "#880e4f") },
  { id: "genshin", name: "Genshin I", category: "Games", path: "https://genshin.hoyoverse.com", icon: makeBadgeIcon("GI", "#4fc3f7", "#1976d2") },
  { id: "valorant", name: "Valorant", category: "Games", path: "C:\\Riot Games\\Riot Client\\RiotClientServices.exe", icon: makeBadgeIcon("VAL", "#ff4655", "#0f1923") },
  { id: "roblox", name: "Roblox", category: "Games", path: "roblox://", icon: makeBadgeIcon("RBLX", "#455a64", "#263238") },
  { id: "ark", name: "ARK", category: "Games", path: "steam://rungameid/346110", icon: makeBadgeIcon("ARK", "#00897b", "#004d40") },
  { id: "naraka", name: "NARAKA BL", category: "Games", path: "steam://rungameid/1203220", icon: makeBadgeIcon("NRK", "#b71c1c", "#212121") },
  { id: "hsr", name: "Honkai St", category: "Games", path: "https://hsr.hoyoverse.com", icon: makeBadgeIcon("HSR", "#5c6bc0", "#283593") },
  { id: "wuthering", name: "Wuthering", category: "Games", path: "https://wutheringwaves.kurogames.com", icon: makeBadgeIcon("WuWa", "#263238", "#00acc1") },
  { id: "zzz", name: "Zenless Z", category: "Games", path: "https://zenless.hoyoverse.com", icon: makeBadgeIcon("ZZZ", "#ff6d00", "#212121") },
  { id: "oncehuman", name: "Once Huma", category: "Games", path: "steam://rungameid/2139460", icon: makeBadgeIcon("ONCE", "#00bcd4", "#d81b60") },
  { id: "wukong", name: "BlackMyth", category: "Games", path: "steam://rungameid/2358720", icon: makeBadgeIcon("WUK", "#212121", "#cfa042") },
  { id: "deadlock", name: "Deadlock", category: "Games", path: "steam://rungameid/1422450", icon: makeBadgeIcon("LOCK", "#8d6e63", "#3e2723") },
  { id: "deltaforce", name: "Delta For", category: "Games", path: "steam://rungameid/2507950", icon: makeBadgeIcon("DF", "#00e676", "#1b5e20", "#111") },
  { id: "strinova", name: "Strinova", category: "Games", path: "steam://rungameid/1282270", icon: makeBadgeIcon("STRN", "#ff7043", "#d84315") },
  { id: "evkey", name: "EVKey", category: "Office", path: "EVKey.exe", icon: makeBadgeIcon("EV", "#0288d1", "#e65100") },
  { id: "zalo", name: "Zalo PC", category: "Chat", path: "https://chat.zalo.me", icon: makeBadgeIcon("Zalo", "#0068ff", "#0045ad") },
  { id: "vscode", name: "VS Code", category: "Office", path: "code", icon: makeBadgeIcon("CODE", "#007acc", "#005a9e") }
];

const BANNER_LIST = [
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80"
];

let state = {
  items: [],
  activeCategory: "all",
  searchQuery: "",
  localBackend: false,
  contextTargetId: null,
  bannerIndex: 0,
  theme: {
    bgImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80",
    bannerImage: BANNER_LIST[0],
    opacity: 35,
    blur: 4,
    textTheme: "light",
    bannerVisible: "show"
  }
};

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", async () => {
  loadState();
  applyTheme();
  renderGrid();
  bindEvents();
  await checkLocalBackend();
});

function loadState() {
  try {
    const savedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
    state.items = savedItems ? JSON.parse(savedItems) : [...DEFAULT_ITEMS];
  } catch {
    state.items = [...DEFAULT_ITEMS];
  }

  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme) {
      state.theme = { ...state.theme, ...JSON.parse(savedTheme) };
    }
  } catch {
    // keep default theme
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(state.items));
}

function saveTheme() {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, JSON.stringify(state.theme));
  } catch (err) {
    showToast("Ảnh quá lớn để lưu vào bộ nhớ trình duyệt, hãy dùng ảnh < 4MB hoặc link ảnh.");
  }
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
    }
  } catch {
    state.localBackend = false;
  }
}

function updateDesktopIconsButton(visible) {
  const btn = document.getElementById("btn-toggle-desktop-icons");
  if (!btn) return;
  const span = btn.querySelector("span");
  if (visible === false) {
    span.textContent = "Hiện Icon Desktop";
  } else {
    span.textContent = "Ẩn Icon Desktop";
  }
}

// ==================== THEME & BACKGROUND ====================
function applyTheme() {
  const root = document.documentElement;
  if (state.theme.bgImage) {
    root.style.setProperty("--bg-image", `url("${state.theme.bgImage}")`);
  }
  if (state.theme.bannerImage) {
    root.style.setProperty("--banner-image", `url("${state.theme.bannerImage}")`);
  }
  root.style.setProperty("--bg-overlay-opacity", (state.theme.opacity / 100).toFixed(2));
  root.style.setProperty("--bg-blur", `${state.theme.blur}px`);

  document.body.classList.toggle("theme-dark-text", state.theme.textTheme === "dark");

  const bannerEl = document.getElementById("hero-banner");
  bannerEl.classList.toggle("banner-collapsed", state.theme.bannerVisible === "hide");

  // Sync modal controls
  document.getElementById("bg-opacity-slider").value = state.theme.opacity;
  document.getElementById("val-opacity").textContent = state.theme.opacity;
  document.getElementById("bg-blur-slider").value = state.theme.blur;
  document.getElementById("val-blur").textContent = state.theme.blur;
  document.getElementById("text-theme-select").value = state.theme.textTheme;
  document.getElementById("banner-toggle-select").value = state.theme.bannerVisible;
}

// ==================== RENDER GRID ====================
function renderGrid() {
  const grid = document.getElementById("game-grid");
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = state.items.filter((item) => {
    const matchCat = state.activeCategory === "all" || item.category === state.activeCategory;
    const matchSearch = !q || item.name.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  document.getElementById("item-count-badge").textContent = filtered.length;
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

// ==================== LAUNCH & PC ACTIONS ====================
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
    } catch (err) {
      // Fallback if server stopped
    }
  }

  // Web mode fallback (GitHub Pages or standalone HTML)
  if (item.path && (item.path.startsWith("http://") || item.path.startsWith("https://") || item.path.includes("://"))) {
    window.open(item.path, "_blank");
    showToast(`Đang mở: ${item.name}`);
  } else {
    showToast(`Chạy file Start-GameMenu.bat trên máy để mở trực tiếp: ${item.path}`);
  }
}

async function scanDesktopShortcuts() {
  if (!state.localBackend) {
    showToast("Hãy chạy Start-GameMenu.bat trên máy Windows để quét Shortcut ngoài Desktop!");
    return;
  }

  showToast("Đang quét Shortcut ngoài Desktop & trích xuất icon...");
  try {
    const res = await fetch("/api/scan-desktop", { method: "POST" });
    const data = await res.json();
    if (!data.ok) {
      showToast("Lỗi quét Desktop: " + data.error);
      return;
    }

    const existingPaths = new Set(state.items.map((x) => (x.path || "").toLowerCase()));
    let added = 0;

    data.items.forEach((sc) => {
      const key = (sc.path || "").toLowerCase();
      if (!existingPaths.has(key)) {
        state.items.unshift({
          id: "desk_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
          name: sc.name,
          category: sc.category || "Games",
          path: sc.path,
          icon: sc.icon || makeBadgeIcon(sc.name.slice(0, 3).toUpperCase(), "#1e88e5", "#1565c0")
        });
        existingPaths.add(key);
        added++;
      }
    });

    saveItems();
    renderGrid();
    showToast(`Đã nhập ${added} shortcut mới từ Desktop!`);
  } catch (err) {
    showToast("Không thể kết nối tới Local Backend.");
  }
}

async function toggleWindowsDesktopIcons() {
  if (!state.localBackend) {
    showToast("Chạy Start-GameMenu.bat trên máy để ẩn/hiện toàn bộ icon ngoài Desktop Windows!");
    return;
  }

  try {
    const res = await fetch("/api/toggle-desktop-icons", { method: "POST" });
    const data = await res.json();
    if (data.ok) {
      updateDesktopIconsButton(data.visible);
      showToast(
        data.visible
          ? "Đã HIỆN lại các icon ngoài màn hình Desktop."
          : "Đã ẨN toàn bộ shortcut ngoài màn hình Desktop (không mất file)!"
      );
    }
  } catch {
    showToast("Không thể thực hiện lệnh ẩn/hiện Desktop.");
  }
}

// ==================== CONTEXT MENU & EVENTS ====================
function openContextMenu(e, itemId) {
  e.preventDefault();
  state.contextTargetId = itemId;
  const menu = document.getElementById("context-menu");
  menu.classList.remove("hidden");

  const x = Math.min(e.clientX, window.innerWidth - 250);
  const y = Math.min(e.clientY, window.innerHeight - 170);
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
}

function bindEvents() {
  // Hide context menu on global click
  document.addEventListener("click", () => {
    document.getElementById("context-menu").classList.add("hidden");
  });

  // Category tabs
  document.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeCategory = btn.dataset.category;
      renderGrid();
    });
  });

  // Search box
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

  // Banner carousel buttons
  document.getElementById("banner-prev").addEventListener("click", () => {
    state.bannerIndex = (state.bannerIndex - 1 + BANNER_LIST.length) % BANNER_LIST.length;
    state.theme.bannerImage = BANNER_LIST[state.bannerIndex];
    applyTheme();
    saveTheme();
  });

  document.getElementById("banner-next").addEventListener("click", () => {
    state.bannerIndex = (state.bannerIndex + 1) % BANNER_LIST.length;
    state.theme.bannerImage = BANNER_LIST[state.bannerIndex];
    applyTheme();
    saveTheme();
  });

  // Top bar buttons
  document.getElementById("btn-scan-desktop").addEventListener("click", scanDesktopShortcuts);
  document.getElementById("btn-toggle-desktop-icons").addEventListener("click", toggleWindowsDesktopIcons);

  document.getElementById("btn-bg-settings").addEventListener("click", () => {
    document.getElementById("modal-bg").classList.remove("hidden");
  });

  document.getElementById("btn-add-item").addEventListener("click", () => {
    openItemModal(null);
  });

  // Close modal buttons
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  // Background image file picker
  document.getElementById("bg-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.theme.bgImage = reader.result;
      applyTheme();
      saveTheme();
      showToast("Đã cập nhật hình nền mới!");
    };
    reader.readAsDataURL(file);
  });

  // Banner image file picker
  document.getElementById("banner-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.theme.bannerImage = reader.result;
      applyTheme();
      saveTheme();
      showToast("Đã cập nhật ảnh Banner!");
    };
    reader.readAsDataURL(file);
  });

  // Background URL apply
  document.getElementById("btn-apply-bg-url").addEventListener("click", () => {
    const url = document.getElementById("bg-url-input").value.trim();
    if (!url) return;
    state.theme.bgImage = url;
    applyTheme();
    saveTheme();
    showToast("Đã đổi hình nền từ URL!");
  });

  document.getElementById("btn-reset-bg").addEventListener("click", () => {
    state.theme.bgImage = "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80";
    applyTheme();
    saveTheme();
    showToast("Đã khôi phục hình nền mặc định.");
  });

  // Preset wallpaper buttons
  document.querySelectorAll(".preset-thumb").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme.bgImage = btn.dataset.bg;
      applyTheme();
      saveTheme();
      showToast(`Đã chọn nền: ${btn.textContent}`);
    });
  });

  // Sliders & theme selects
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

  document.getElementById("text-theme-select").addEventListener("change", (e) => {
    state.theme.textTheme = e.target.value;
    applyTheme();
    saveTheme();
  });

  document.getElementById("banner-toggle-select").addEventListener("change", (e) => {
    state.theme.bannerVisible = e.target.value;
    applyTheme();
    saveTheme();
  });

  // Context menu actions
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
      showToast("Tính năng mở thư mục yêu cầu chạy qua Start-GameMenu.bat trên PC.");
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

  // Add/Edit Modal actions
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
      showToast("Chạy Start-GameMenu.bat trên PC để chọn file trực tiếp và tự trích xuất icon!");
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
      icon = makeBadgeIcon(name.slice(0, 3).toUpperCase(), "#d32f2f", "#1976d2");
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
  }, 3200);
}
