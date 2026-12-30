const loginCard = document.getElementById("admin-login-card");
const dashboard = document.getElementById("admin-dashboard");
const loginForm = document.getElementById("admin-login-form");
const loginBtn = document.getElementById("admin-login-btn");
const loginError = document.getElementById("admin-login-error");
const logoutBtn = document.getElementById("admin-logout");
const userBadge = document.getElementById("admin-user-badge");
const actionError = document.getElementById("admin-action-error");
const actionSuccess = document.getElementById("admin-action-success");

const settingsForm = document.getElementById("settings-form");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const heroFileInput = document.getElementById("set-hero-file");
const heroUrlInput = document.getElementById("set-hero-url");
const heroPreviewImg = document.getElementById("hero-preview-img");
const clearHeroPhotoBtn = document.getElementById("clear-hero-photo");

const addCatForm = document.getElementById("add-cat-form");
const addCatBtn = document.getElementById("add-cat-btn");
const addMenuForm = document.getElementById("add-menu-form");
const addMenuBtn = document.getElementById("add-menu-btn");

const addGalForm = document.getElementById("add-gallery-form");
const addGalBtn = document.getElementById("add-gal-btn");
const newGalFile = document.getElementById("new-gal-file");
const newGalUrl = document.getElementById("new-gal-url");
const newGalPreview = document.getElementById("new-gal-preview");

const addHlForm = document.getElementById("add-highlight-form");
const addHlBtn = document.getElementById("add-hl-btn");
const newHlFile = document.getElementById("new-hl-file");

const addTeamForm = document.getElementById("add-team-form");
const addTeamBtn = document.getElementById("add-team-btn");
const newTeamFile = document.getElementById("new-team-file");
const newTeamUrl = document.getElementById("new-team-url");
const newTeamPreview = document.getElementById("new-team-preview");
const newTeamInitials = document.getElementById("new-team-initials");
const clearNewPhotoBtn = document.getElementById("clear-new-photo");

const addUserForm = document.getElementById("add-user-form");
const addUserBtn = document.getElementById("add-user-btn");
const changePwForm = document.getElementById("change-pw-form");
const changePwBtn = document.getElementById("change-pw-btn");

let adminToken = sessionStorage.getItem("adminToken") || "";
let currentUser = null;
let currentTeam = [];
let currentCategories = [];
let currentMenu = [];
let currentGallery = [];
let currentHighlights = [];
let currentUsers = [];
let currentAuditLogs = [];
let currentCurrency = "$";
let adminMenuFilter = "all";
let activeTab = "settings";

let editingMemberId = null;
let editingMenuId = null;
let editingCatId = null;
let editingGalId = null;
let editingHlId = null;
let editingUserId = null;

let heroPhotoData = "";
let heroClearPhoto = false;
let newPhotoData = "";
let editPhotoData = "";
let editClearPhoto = false;
let newGalData = "";
let editGalData = "";
let newHlData = "";
let editHlData = "";

const limits = { reviews: 100, messages: 100, subscribers: 100 };

const api = (path, options = {}) =>
  fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      ...(options.headers || {})
    }
  });

const escapeText = (str) => {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
};

const showBanner = (msg, isError = false) => {
  actionError.hidden = true;
  actionSuccess.hidden = true;
  const target = isError ? actionError : actionSuccess;
  target.textContent = msg;
  target.hidden = false;
  if (!isError) {
    clearTimeout(showBanner._t);
    showBanner._t = setTimeout(() => {
      actionSuccess.hidden = true;
    }, 4500);
  }
};

function resizeImageFile(file, maxSize = 320, squareCrop = true) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image file."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (squareCrop) {
          canvas.width = maxSize;
          canvas.height = maxSize;
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, maxSize, maxSize);
        } else {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function canDeleteOperational() {
  return currentUser && (currentUser.role === "owner" || currentUser.role === "manager");
}

function isOwner() {
  return currentUser && currentUser.role === "owner";
}

function applyRoleVisibility(user) {
  currentUser = user;
  if (!user) return;
  userBadge.textContent = `${user.display_name} · ${user.role.toUpperCase()}`;
  userBadge.hidden = false;

  document.querySelectorAll("[data-roles]").forEach((el) => {
    const allowed = el.dataset.roles.split(",").map((s) => s.trim());
    el.hidden = !allowed.includes(user.role);
  });

  document.querySelectorAll("[data-owner-only]").forEach((el) => {
    el.disabled = user.role !== "owner";
  });
  const togglesBox = document.getElementById("section-toggles-box");
  if (togglesBox) togglesBox.hidden = user.role !== "owner";

  // Ensure activeTab is permitted for this role
  const currentTabBtn = document.querySelector(`.admin-tab[data-tab="${activeTab}"]`);
  if (!currentTabBtn || currentTabBtn.hidden) {
    const firstVisibleTab = document.querySelector(".admin-tab:not([hidden])");
    if (firstVisibleTab) activeTab = firstVisibleTab.dataset.tab;
  }
}

const switchTab = (tabName) => {
  const tabBtn = document.querySelector(`.admin-tab[data-tab="${tabName}"]`);
  if (!tabBtn || tabBtn.hidden) return;
  activeTab = tabName;
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
  document.querySelectorAll(".admin-panel").forEach((panel) => {
    if (panel.id === `tab-${tabName}`) {
      panel.hidden = false;
    } else {
      panel.hidden = true;
    }
  });
};

document.querySelectorAll(".admin-tab").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
});

const showLoggedOut = () => {
  sessionStorage.removeItem("adminToken");
  adminToken = "";
  currentUser = null;
  loginCard.hidden = false;
  dashboard.hidden = true;
  logoutBtn.hidden = true;
  userBadge.hidden = true;
};

function formatPrice(price, currency) {
  const n = Number(price || 0);
  const sym = currency || "$";
  if (sym === "৳") {
    return Number.isInteger(n) ? `${sym}${n}` : `${sym}${n.toFixed(2)}`;
  }
  return `${sym}${n.toFixed(2)}`;
}

// Hero file/URL preview
heroFileInput.addEventListener("change", async () => {
  const file = heroFileInput.files?.[0];
  if (!file) return;
  try {
    heroPhotoData = await resizeImageFile(file, 1000, false);
    heroClearPhoto = false;
    heroUrlInput.value = "";
    heroPreviewImg.src = heroPhotoData;
  } catch (err) {
    showBanner(err.message, true);
    heroFileInput.value = "";
  }
});

heroUrlInput.addEventListener("input", () => {
  heroPhotoData = "";
  heroClearPhoto = false;
  heroFileInput.value = "";
  const val = heroUrlInput.value.trim();
  heroPreviewImg.src = val || "assets/hero-coffee.jpg";
});

clearHeroPhotoBtn.addEventListener("click", () => {
  heroPhotoData = "";
  heroClearPhoto = true;
  heroFileInput.value = "";
  heroUrlInput.value = "assets/hero-coffee.jpg";
  heroPreviewImg.src = "assets/hero-coffee.jpg";
});

// Gallery add file/URL preview
newGalFile.addEventListener("change", async () => {
  const file = newGalFile.files?.[0];
  if (!file) return;
  try {
    newGalData = await resizeImageFile(file, 1000, false);
    newGalUrl.value = "";
    newGalPreview.src = newGalData;
    newGalPreview.hidden = false;
  } catch (err) {
    showBanner(err.message, true);
    newGalFile.value = "";
  }
});

newGalUrl.addEventListener("input", () => {
  newGalData = "";
  newGalFile.value = "";
  const u = newGalUrl.value.trim();
  if (u) {
    newGalPreview.src = u;
    newGalPreview.hidden = false;
  } else {
    newGalPreview.hidden = true;
  }
});

// Highlight add file
newHlFile.addEventListener("change", async () => {
  const file = newHlFile.files?.[0];
  if (!file) return;
  try {
    newHlData = await resizeImageFile(file, 800, false);
    document.getElementById("new-hl-url").value = "";
  } catch (err) {
    showBanner(err.message, true);
    newHlFile.value = "";
  }
});

// Team add file/URL preview
const updateNewPreview = (src, nameText) => {
  const initials = (nameText || "?").trim().charAt(0).toUpperCase() || "?";
  newTeamInitials.textContent = initials;
  if (src) {
    newTeamPreview.src = src;
    newTeamPreview.hidden = false;
    newTeamInitials.hidden = true;
    clearNewPhotoBtn.hidden = false;
  } else {
    newTeamPreview.removeAttribute("src");
    newTeamPreview.hidden = true;
    newTeamInitials.hidden = false;
    clearNewPhotoBtn.hidden = true;
  }
};

document.getElementById("new-team-name").addEventListener("input", (e) => {
  if (!newPhotoData && !newTeamUrl.value.trim()) updateNewPreview("", e.target.value);
});

newTeamFile.addEventListener("change", async () => {
  const file = newTeamFile.files?.[0];
  if (!file) return;
  try {
    newPhotoData = await resizeImageFile(file, 320, true);
    newTeamUrl.value = "";
    updateNewPreview(newPhotoData, document.getElementById("new-team-name").value);
  } catch (err) {
    showBanner(err.message, true);
    newTeamFile.value = "";
  }
});

newTeamUrl.addEventListener("input", () => {
  newPhotoData = "";
  newTeamFile.value = "";
  updateNewPreview(newTeamUrl.value.trim(), document.getElementById("new-team-name").value);
});

clearNewPhotoBtn.addEventListener("click", () => {
  newPhotoData = "";
  newTeamFile.value = "";
  newTeamUrl.value = "";
  updateNewPreview("", document.getElementById("new-team-name").value);
});

function populateSettingsForm(settings = {}) {
  currentCurrency = settings.currency || "$";
  const textFields = [
    "brand_name", "currency", "phone", "email", "address", "map_query",
    "hours_summary", "weekday_hours", "weekend_hours",
    "facebook_url", "instagram_url", "twitter_url",
    "story_text", "mission_text",
    "hero_eyebrow", "hero_subtitle", "hero_photo_url",
    "hero_trust_1_title", "hero_trust_1_sub",
    "hero_trust_2_title", "hero_trust_2_sub",
    "hero_trust_3_title", "hero_trust_3_sub"
  ];
  textFields.forEach((key) => {
    const el = settingsForm.elements[key];
    if (el) el.value = settings[key] ?? "";
  });
  if (settings.hero_photo_url) {
    heroPreviewImg.src = settings.hero_photo_url;
  }

  const boolFields = [
    "show_highlights", "show_favorites", "show_hours", "show_reviews",
    "show_about", "show_team", "show_menu", "show_gallery", "show_newsletter"
  ];
  boolFields.forEach((key) => {
    const el = settingsForm.elements[key];
    if (el) el.checked = settings[key] !== "0";
  });
}

function renderCategories(categories) {
  currentCategories = categories;
  const selectEl = document.getElementById("new-menu-category");
  const prevCat = selectEl.value;
  selectEl.innerHTML = categories.map((c) =>
    `<option value="${escapeText(c.slug)}">${escapeText(c.icon ? `${c.icon} ` : "")}${escapeText(c.name)}</option>`
  ).join("");
  if (categories.some((c) => c.slug === prevCat)) selectEl.value = prevCat;

  const listEl = document.getElementById("admin-categories-list");
  if (!categories.length) {
    listEl.innerHTML = "<p>No categories yet.</p>";
  } else {
    listEl.innerHTML = categories.map((c, idx) => {
      if (editingCatId === c.id) {
        return `
          <div class="admin-cat-chip">
            <input id="edit-cat-icon-${c.id}" type="text" value="${escapeText(c.icon)}" maxlength="16" style="width:52px" aria-label="Category icon">
            <input id="edit-cat-name-${c.id}" type="text" value="${escapeText(c.name)}" maxlength="50" style="width:140px" aria-label="Category name">
            <button class="btn-sm btn-primary-sm" type="button" data-action="save-cat" data-id="${c.id}">Save</button>
            <button class="btn-sm" type="button" data-action="cancel-cat-edit">Cancel</button>
          </div>
        `;
      }
      return `
        <div class="admin-cat-chip">
          <span>${escapeText(c.icon ? `${c.icon} ` : "")}<strong>${escapeText(c.name)}</strong></span>
          <button class="btn-sm" type="button" data-action="edit-cat" data-id="${c.id}">Rename</button>
          <button class="btn-sm" type="button" data-action="move-cat" data-id="${c.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move left">&larr;</button>
          <button class="btn-sm" type="button" data-action="move-cat" data-id="${c.id}" data-dir="1" ${idx === categories.length - 1 ? "disabled" : ""} aria-label="Move right">&rarr;</button>
          <button class="btn-sm btn-danger" type="button" data-action="delete-cat" data-id="${c.id}">&times;</button>
        </div>
      `;
    }).join("");
  }

  const filterBar = document.getElementById("admin-menu-filters");
  if (adminMenuFilter !== "all" && !categories.some((c) => c.slug === adminMenuFilter)) {
    adminMenuFilter = "all";
  }
  filterBar.innerHTML = [
    `<button class="filter-btn ${adminMenuFilter === "all" ? "is-active" : ""}" type="button" data-admin-menu-filter="all" aria-pressed="${adminMenuFilter === "all"}">All</button>`,
    ...categories.map((c) => {
      const active = adminMenuFilter === c.slug;
      const label = `${c.icon ? `${c.icon} ` : ""}${c.name}`;
      return `<button class="filter-btn ${active ? "is-active" : ""}" type="button" data-admin-menu-filter="${escapeText(c.slug)}" aria-pressed="${active}">${escapeText(label)}</button>`;
    })
  ].join("");
}

function renderMenuList(menu) {
  currentMenu = menu;
  document.getElementById("menu-count").textContent = menu.length;
  const container = document.getElementById("admin-menu-list");
  const filtered = adminMenuFilter === "all" ? menu : menu.filter((m) => m.category === adminMenuFilter);
  const catMap = Object.fromEntries(currentCategories.map((c) => [c.slug, c.name]));

  if (!filtered.length) {
    container.innerHTML = "<p>No menu items in this view.</p>";
    return;
  }

  container.innerHTML = filtered.map((item, idx) => {
    if (editingMenuId === item.id) {
      const optionsHtml = currentCategories.map((c) =>
        `<option value="${escapeText(c.slug)}" ${item.category === c.slug ? "selected" : ""}>${escapeText(c.icon ? `${c.icon} ` : "")}${escapeText(c.name)}</option>`
      ).join("");
      return `
        <article class="admin-team-card is-editing" data-menu-id="${item.id}">
          <div class="form-row form-row-3">
            <div class="form-group">
              <label for="edit-menu-name-${item.id}">Item Name</label>
              <input id="edit-menu-name-${item.id}" type="text" value="${escapeText(item.name)}" maxlength="80" required>
            </div>
            <div class="form-group">
              <label for="edit-menu-cat-${item.id}">Category</label>
              <select id="edit-menu-cat-${item.id}">${optionsHtml}</select>
            </div>
            <div class="form-group">
              <label for="edit-menu-price-${item.id}">Price (${escapeText(currentCurrency)})</label>
              <input id="edit-menu-price-${item.id}" type="number" step="0.01" min="0" max="100000" value="${Number(item.price)}" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="edit-menu-desc-${item.id}">Description</label>
              <input id="edit-menu-desc-${item.id}" type="text" value="${escapeText(item.description)}" maxlength="200" required>
            </div>
            <div class="form-group">
              <label for="edit-menu-badge-${item.id}">Badge (optional)</label>
              <input id="edit-menu-badge-${item.id}" type="text" value="${escapeText(item.badge || "")}" maxlength="30">
            </div>
          </div>
          <div class="admin-actions">
            <label class="admin-check-label">
              <input id="edit-menu-fav-${item.id}" type="checkbox" ${item.is_favorite ? "checked" : ""}>
              Customer Favorite
            </label>
            <button class="btn-sm btn-primary-sm" type="button" data-action="save-menu" data-id="${item.id}">Save</button>
            <button class="btn-sm" type="button" data-action="cancel-menu-edit">Cancel</button>
          </div>
        </article>
      `;
    }

    return `
      <article class="admin-team-card" data-menu-id="${item.id}">
        <div>
          <div class="admin-item-head">
            <strong>${escapeText(item.name)}</strong>
            <span class="menu-price">${escapeText(formatPrice(item.price, currentCurrency))}</span>
            <span class="badge badge-ok">${escapeText(catMap[item.category] || item.category)}</span>
            ${item.is_favorite ? `<span class="badge badge-pending">Favorite</span>` : ""}
          </div>
          <p>${escapeText(item.description)}</p>
        </div>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="edit-menu" data-id="${item.id}">Edit</button>
          <button class="btn-sm" type="button" data-action="move-menu" data-id="${item.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move up">&uarr;</button>
          <button class="btn-sm" type="button" data-action="move-menu" data-id="${item.id}" data-dir="1" ${idx === filtered.length - 1 ? "disabled" : ""} aria-label="Move down">&darr;</button>
          <button class="btn-sm btn-danger" type="button" data-action="delete-menu" data-id="${item.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderGalleryList(gallery) {
  currentGallery = gallery;
  document.getElementById("gallery-count").textContent = gallery.length;
  const container = document.getElementById("admin-gallery-list");
  if (!gallery.length) {
    container.innerHTML = "<p>No gallery photos yet.</p>";
    return;
  }

  container.innerHTML = gallery.map((g, idx) => {
    if (editingGalId === g.id) {
      return `
        <article class="admin-team-card is-editing">
          <div class="form-row">
            <div class="form-group">
              <label for="edit-gal-cap-${g.id}">Caption</label>
              <input id="edit-gal-cap-${g.id}" type="text" value="${escapeText(g.caption)}" maxlength="80" required>
            </div>
            <div class="form-group">
              <label for="edit-gal-alt-${g.id}">Alt Text</label>
              <input id="edit-gal-alt-${g.id}" type="text" value="${escapeText(g.alt_text)}" maxlength="160" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="edit-gal-file-${g.id}">Replace Image File</label>
              <input id="edit-gal-file-${g.id}" type="file" accept="image/jpeg,image/png,image/webp,image/*" data-edit-gal-file="${g.id}">
            </div>
            <div class="form-group">
              <label for="edit-gal-url-${g.id}">Or Photo URL</label>
              <input id="edit-gal-url-${g.id}" type="text" value="${escapeText(g.photo_url)}" maxlength="300">
            </div>
          </div>
          <div class="form-group">
            <img id="edit-gal-preview-${g.id}" class="admin-thumb-preview" src="${escapeText(g.photo_url)}" alt="${escapeText(g.alt_text)}">
          </div>
          <div class="admin-actions">
            <button class="btn-sm btn-primary-sm" type="button" data-action="save-gal" data-id="${g.id}">Save</button>
            <button class="btn-sm" type="button" data-action="cancel-gal-edit">Cancel</button>
          </div>
        </article>
      `;
    }

    return `
      <article class="admin-team-card">
        <div>
          <img class="admin-thumb-preview" src="${escapeText(g.photo_url)}" alt="${escapeText(g.alt_text)}">
          <p style="margin-top:0.5rem"><strong>${escapeText(g.caption)}</strong></p>
        </div>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="edit-gal" data-id="${g.id}">Edit</button>
          <button class="btn-sm" type="button" data-action="move-gal" data-id="${g.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move up">&uarr;</button>
          <button class="btn-sm" type="button" data-action="move-gal" data-id="${g.id}" data-dir="1" ${idx === gallery.length - 1 ? "disabled" : ""} aria-label="Move down">&darr;</button>
          <button class="btn-sm btn-danger" type="button" data-action="delete-gal" data-id="${g.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderHighlightsList(highlights) {
  currentHighlights = highlights;
  const container = document.getElementById("admin-highlights-list");
  if (!highlights.length) {
    container.innerHTML = "<p>No highlight cards yet.</p>";
    return;
  }

  container.innerHTML = highlights.map((h, idx) => {
    if (editingHlId === h.id) {
      return `
        <article class="admin-team-card is-editing">
          <div class="form-row form-row-3">
            <div class="form-group">
              <label for="edit-hl-title-${h.id}">Title</label>
              <input id="edit-hl-title-${h.id}" type="text" value="${escapeText(h.title)}" maxlength="80" required>
            </div>
            <div class="form-group">
              <label for="edit-hl-icon-${h.id}">Icon</label>
              <select id="edit-hl-icon-${h.id}">
                <option value="coffee" ${h.icon_key === "coffee" ? "selected" : ""}>Coffee</option>
                <option value="pastry" ${h.icon_key === "pastry" ? "selected" : ""}>Pastry</option>
                <option value="heart" ${h.icon_key === "heart" ? "selected" : ""}>Heart</option>
                <option value="star" ${h.icon_key === "star" ? "selected" : ""}>Star</option>
              </select>
            </div>
            <div class="form-group">
              <label for="edit-hl-file-${h.id}">Replace Photo</label>
              <input id="edit-hl-file-${h.id}" type="file" accept="image/jpeg,image/png,image/webp,image/*" data-edit-hl-file="${h.id}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="edit-hl-desc-${h.id}">Description</label>
              <input id="edit-hl-desc-${h.id}" type="text" value="${escapeText(h.description)}" maxlength="240" required>
            </div>
            <div class="form-group">
              <label for="edit-hl-url-${h.id}">Or Photo URL</label>
              <input id="edit-hl-url-${h.id}" type="text" value="${escapeText(h.photo_url)}" maxlength="300">
            </div>
          </div>
          <div class="form-group">
            <img id="edit-hl-preview-${h.id}" class="admin-thumb-preview" ${h.photo_url ? `src="${escapeText(h.photo_url)}"` : "hidden"} alt="${escapeText(h.title)}">
          </div>
          <div class="admin-actions">
            <button class="btn-sm btn-primary-sm" type="button" data-action="save-hl" data-id="${h.id}">Save</button>
            <button class="btn-sm" type="button" data-action="cancel-hl-edit">Cancel</button>
          </div>
        </article>
      `;
    }

    return `
      <article class="admin-team-card">
        <div>
          ${h.photo_url ? `<img class="admin-thumb-preview" src="${escapeText(h.photo_url)}" alt="${escapeText(h.title)}">` : ""}
          <p style="margin-top:0.5rem"><strong>${escapeText(h.title)}</strong> <span class="badge badge-ok">${escapeText(h.icon_key)}</span></p>
          <p>${escapeText(h.description)}</p>
        </div>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="edit-hl" data-id="${h.id}">Edit</button>
          <button class="btn-sm" type="button" data-action="move-hl" data-id="${h.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move up">&uarr;</button>
          <button class="btn-sm" type="button" data-action="move-hl" data-id="${h.id}" data-dir="1" ${idx === highlights.length - 1 ? "disabled" : ""} aria-label="Move down">&darr;</button>
          <button class="btn-sm btn-danger" type="button" data-action="delete-hl" data-id="${h.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderTeamList(team) {
  currentTeam = team;
  document.getElementById("team-count").textContent = team.length;
  const container = document.getElementById("admin-team-list");
  if (!team.length) {
    container.innerHTML = "<p>No team members yet.</p>";
    return;
  }

  container.innerHTML = team.map((m, idx) => {
    const avatarHtml = m.photo_url
      ? `<img class="admin-avatar-preview" src="${escapeText(m.photo_url)}" alt="${escapeText(m.name)}">`
      : `<span class="team-avatar-fallback">${escapeText((m.name || "?").charAt(0).toUpperCase())}</span>`;

    if (editingMemberId === m.id) {
      return `
        <article class="admin-team-card is-editing" data-member-id="${m.id}">
          <div class="admin-team-composer">
            <div class="admin-avatar-box">
              <img id="edit-preview-${m.id}" class="admin-avatar-preview" ${m.photo_url && !editClearPhoto ? `src="${escapeText(m.photo_url)}"` : "hidden"} alt="${escapeText(m.name)}">
              <span id="edit-initials-${m.id}" class="team-avatar-fallback" ${m.photo_url && !editClearPhoto ? "hidden" : ""}>${escapeText(m.name.charAt(0).toUpperCase())}</span>
            </div>
            <div class="admin-team-fields">
              <div class="form-row">
                <div class="form-group">
                  <label for="edit-name-${m.id}">Name</label>
                  <input id="edit-name-${m.id}" type="text" value="${escapeText(m.name)}" maxlength="80" required>
                </div>
                <div class="form-group">
                  <label for="edit-role-${m.id}">Role</label>
                  <input id="edit-role-${m.id}" type="text" value="${escapeText(m.role)}" maxlength="80" required>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="edit-file-${m.id}">Replace Photo (file)</label>
                  <input id="edit-file-${m.id}" type="file" accept="image/jpeg,image/png,image/webp,image/*" data-edit-file="${m.id}">
                </div>
                <div class="form-group">
                  <label for="edit-url-${m.id}">Or Photo URL</label>
                  <input id="edit-url-${m.id}" type="text" value="${escapeText(m.photo_url)}" maxlength="300">
                </div>
              </div>
              <div class="admin-actions">
                <button class="btn-sm btn-primary-sm" type="button" data-action="save-member" data-id="${m.id}">Save</button>
                <button class="btn-sm" type="button" data-action="clear-member-photo" data-id="${m.id}">Remove Photo</button>
                <button class="btn-sm" type="button" data-action="cancel-edit">Cancel</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <article class="admin-team-card" data-member-id="${m.id}">
        <div class="admin-team-head">
          ${avatarHtml}
          <div class="admin-team-meta">
            <strong>${escapeText(m.name)}</strong>
            <span class="team-role">${escapeText(m.role)}</span>
          </div>
        </div>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="edit-member" data-id="${m.id}">Edit / Rename</button>
          <button class="btn-sm" type="button" data-action="move-member" data-id="${m.id}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move up">&uarr;</button>
          <button class="btn-sm" type="button" data-action="move-member" data-id="${m.id}" data-dir="1" ${idx === team.length - 1 ? "disabled" : ""} aria-label="Move down">&darr;</button>
          ${isOwner() ? `<button class="btn-sm btn-danger" type="button" data-action="delete-member" data-id="${m.id}">Delete</button>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

function renderUsersAndAudit(users, logs) {
  currentUsers = users;
  currentAuditLogs = logs;
  const usersEl = document.getElementById("admin-users-list");
  usersEl.innerHTML = users.length
    ? users.map((u) => {
      const isSelf = currentUser && u.id === currentUser.id;
      if (editingUserId === u.id) {
        return `
          <article class="admin-team-card is-editing">
            <div class="form-row form-row-3">
              <div class="form-group">
                <label for="edit-u-name-${u.id}">Display Name</label>
                <input id="edit-u-name-${u.id}" type="text" value="${escapeText(u.display_name)}" maxlength="80" required>
              </div>
              <div class="form-group">
                <label for="edit-u-role-${u.id}">Role</label>
                <select id="edit-u-role-${u.id}">
                  <option value="owner" ${u.role === "owner" ? "selected" : ""}>Owner</option>
                  <option value="manager" ${u.role === "manager" ? "selected" : ""}>Manager</option>
                  <option value="staff" ${u.role === "staff" ? "selected" : ""}>Staff</option>
                </select>
              </div>
              <div class="form-group">
                <label for="edit-u-pw-${u.id}">Reset Password (optional)</label>
                <input id="edit-u-pw-${u.id}" type="password" minlength="6" maxlength="100" placeholder="Leave blank to keep">
              </div>
            </div>
            <div class="admin-actions">
              <label class="admin-check-label">
                <input id="edit-u-active-${u.id}" type="checkbox" ${u.is_active ? "checked" : ""}>
                Account Active
              </label>
              <button class="btn-sm btn-primary-sm" type="button" data-action="save-user" data-id="${u.id}">Save</button>
              <button class="btn-sm" type="button" data-action="cancel-user-edit">Cancel</button>
            </div>
          </article>
        `;
      }

      return `
        <article class="admin-team-card">
          <div>
            <div class="admin-item-head">
              <strong>${escapeText(u.display_name)}</strong>
              <span class="review-source">@${escapeText(u.username)}</span>
              <span class="badge badge-ok">${escapeText(u.role)}</span>
              <span class="badge ${u.is_active ? "badge-ok" : "badge-pending"}">${u.is_active ? "Active" : "Disabled"}</span>
            </div>
          </div>
          <div class="admin-actions">
            <button class="btn-sm" type="button" data-action="edit-user" data-id="${u.id}">Edit / Role</button>
            ${!isSelf ? `<button class="btn-sm btn-danger" type="button" data-action="delete-user" data-id="${u.id}">Delete</button>` : `<span class="review-source">(Current session)</span>`}
          </div>
        </article>
      `;
    }).join("")
    : "<p>No users found.</p>";

  const auditEl = document.getElementById("admin-audit-list");
  auditEl.innerHTML = logs.length
    ? logs.map((l) => `
      <div class="admin-audit-row">
        <span><strong>${escapeText(l.actor_username)}</strong> (${escapeText(l.actor_role)}): <code>${escapeText(l.action)}</code> ${l.target ? `— ${escapeText(l.target)}` : ""}</span>
        <span class="review-source">${escapeText(l.created_at)}</span>
      </div>
    `).join("")
    : "<p>No audit entries yet.</p>";
}

async function loadDashboard() {
  const siteRes = await api("/api/admin/site");
  if (siteRes.status === 401) {
    showLoggedOut();
    return false;
  }
  if (siteRes.status === 429) {
    const errBody = await siteRes.json().catch(() => ({}));
    throw new Error(errBody.error || "Too many attempts. Please wait and try again.");
  }
  if (!siteRes.ok) throw new Error("Could not load admin workspace.");

  const siteData = await siteRes.json();
  applyRoleVisibility(siteData.user);

  const [msgRes, revRes, subRes, usersRes, auditRes] = await Promise.all([
    api(`/api/admin/messages?limit=${limits.messages}`),
    api(`/api/admin/reviews?limit=${limits.reviews}`),
    api(`/api/admin/subscribers?limit=${limits.subscribers}`),
    isOwner() ? api("/api/admin/users") : Promise.resolve(null),
    isOwner() ? api("/api/admin/audit?limit=40") : Promise.resolve(null)
  ]);

  if ([msgRes, revRes, subRes].some((r) => r.status === 401)) {
    showLoggedOut();
    return false;
  }

  const { messages = [], total: msgTotal = messages.length } = await msgRes.json();
  const { reviews = [], total: revTotal = reviews.length } = await revRes.json();
  const { subscribers = [], total: subTotal = subscribers.length } = await subRes.json();

  document.getElementById("reviews-count").textContent = revTotal;
  document.getElementById("messages-count").textContent = msgTotal;
  document.getElementById("subscribers-count").textContent = subTotal;

  populateSettingsForm(siteData.settings || {});
  renderCategories(siteData.categories || []);
  renderMenuList(siteData.menu || []);
  renderGalleryList(siteData.gallery || []);
  renderHighlightsList(siteData.highlights || []);
  renderTeamList(siteData.team || []);

  if (isOwner() && usersRes && auditRes && usersRes.ok && auditRes.ok) {
    const { users = [] } = await usersRes.json();
    const { logs = [] } = await auditRes.json();
    renderUsersAndAudit(users, logs);
  }

  loginCard.hidden = true;
  dashboard.hidden = false;
  logoutBtn.hidden = false;

  const canDel = canDeleteOperational();

  document.getElementById("admin-reviews-list").innerHTML = reviews.length
    ? reviews.map((r) => `
      <div class="admin-item">
        <div class="admin-item-head">
          <strong>${escapeText(r.name)}</strong> (${r.rating} ★)
          <span class="badge ${r.status === "approved" ? "badge-ok" : "badge-pending"}">${r.status}</span>
          <span class="review-source">${escapeText(r.created_at || "")}</span>
        </div>
        <p>${escapeText(r.comment)}</p>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="toggle-review" data-id="${r.id}" data-status="${r.status === "approved" ? "pending" : "approved"}">
            ${r.status === "approved" ? "Unpublish" : "Approve & Publish"}
          </button>
          ${canDel ? `<button class="btn-sm btn-danger" type="button" data-action="delete-review" data-id="${r.id}">Delete</button>` : ""}
        </div>
      </div>
    `).join("") + (revTotal > reviews.length ? `<button class="btn-sm" type="button" data-action="more" data-target="reviews">Load more (${reviews.length}/${revTotal})</button>` : "")
    : "<p>No reviews yet.</p>";

  document.getElementById("admin-messages-list").innerHTML = messages.length
    ? messages.map((m) => `
      <div class="admin-item">
        <div class="admin-item-head">
          <strong>${escapeText(m.name)}</strong> (${escapeText(m.email)})
          <span class="badge ${m.is_read ? "badge-ok" : "badge-pending"}">${m.is_read ? "Read" : "Unread"}</span>
          <span class="review-source">${escapeText(m.created_at || "")}</span>
        </div>
        <p><strong>Subject:</strong> ${escapeText(m.subject)}</p>
        <p>${escapeText(m.message)}</p>
        <div class="admin-actions">
          <button class="btn-sm" type="button" data-action="toggle-message" data-id="${m.id}" data-read="${m.is_read ? 0 : 1}">
            ${m.is_read ? "Mark Unread" : "Mark Read"}
          </button>
          ${canDel ? `<button class="btn-sm btn-danger" type="button" data-action="delete-message" data-id="${m.id}">Delete</button>` : ""}
        </div>
      </div>
    `).join("") + (msgTotal > messages.length ? `<button class="btn-sm" type="button" data-action="more" data-target="messages">Load more (${messages.length}/${msgTotal})</button>` : "")
    : "<p>No messages yet.</p>";

  document.getElementById("admin-subscribers-list").innerHTML = subscribers.length
    ? subscribers.map((s) => `
      <div class="admin-item">
        <div class="admin-item-head">
          <strong>${escapeText(s.email)}</strong>
          <span class="badge badge-ok">Subscribed</span>
          <span class="review-source">${escapeText(s.created_at || "")}</span>
        </div>
        ${canDel ? `<div class="admin-actions"><button class="btn-sm btn-danger" type="button" data-action="delete-subscriber" data-id="${s.id}">Delete</button></div>` : ""}
      </div>
    `).join("") + (subTotal > subscribers.length ? `<button class="btn-sm" type="button" data-action="more" data-target="subscribers">Load more (${subscribers.length}/${subTotal})</button>` : "")
    : "<p>No subscribers yet.</p>";

  switchTab(activeTab);
  return true;
}

async function swapSortOrder(btn, list, numId, dir, basePath) {
  const idx = list.findIndex((item) => item.id === numId);
  const swapIdx = idx + Number(dir);
  if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
  const itemA = list[idx];
  const itemB = list[swapIdx];
  let sortA = Number(itemB.sort_order);
  let sortB = Number(itemA.sort_order);
  if (!Number.isFinite(sortA) || !Number.isFinite(sortB) || sortA === sortB) {
    sortA = swapIdx + 1;
    sortB = idx + 1;
  }
  btn.disabled = true;
  try {
    const [r1, r2] = await Promise.all([
      api(`${basePath}/${itemA.id}`, { method: "PATCH", body: JSON.stringify({ sort_order: sortA }) }),
      api(`${basePath}/${itemB.id}`, { method: "PATCH", body: JSON.stringify({ sort_order: sortB }) })
    ]);
    if (r1.status === 401 || r2.status === 401) {
      showLoggedOut();
      return;
    }
    if (!r1.ok || !r2.ok) throw new Error("Failed to reorder items.");
    sessionStorage.removeItem("lcs_site_cache");
    await loadDashboard();
  } catch (err) {
    showBanner(err.message || "Could not reorder.", true);
  } finally {
    btn.disabled = false;
  }
}

async function runAdminAction(btn, path, method, body, successMsg) {
  actionError.hidden = true;
  if (btn) btn.disabled = true;
  try {
    const res = await api(path, {
      method,
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (res.status === 401) {
      showLoggedOut();
      return null;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Action failed.");
    sessionStorage.removeItem("lcs_site_cache");
    await loadDashboard();
    if (successMsg) showBanner(successMsg);
    return data;
  } catch (err) {
    showBanner(err.message || "Action failed.", true);
    return null;
  } finally {
    if (btn) btn.disabled = false;
  }
}

settingsForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {};
  Array.from(settingsForm.elements).forEach((el) => {
    if (!el.name) return;
    if (!isOwner() && el.dataset.ownerOnly === "1") return;
    payload[el.name] = el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value;
  });
  if (heroPhotoData) payload.hero_photo_data = heroPhotoData;
  else if (heroClearPhoto) payload.clear_hero_photo = true;
  const ok = await runAdminAction(saveSettingsBtn, "/api/admin/settings", "PUT", payload, "Business settings saved.");
  if (ok) {
    heroPhotoData = "";
    heroClearPhoto = false;
    heroFileInput.value = "";
  }
});

addCatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("new-cat-name").value.trim();
  const icon = document.getElementById("new-cat-icon").value.trim();
  const ok = await runAdminAction(addCatBtn, "/api/admin/categories", "POST", { name, icon }, "Category added.");
  if (ok) addCatForm.reset();
});

addMenuForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("new-menu-name").value.trim(),
    category: document.getElementById("new-menu-category").value,
    price: Number(document.getElementById("new-menu-price").value),
    description: document.getElementById("new-menu-desc").value.trim(),
    badge: document.getElementById("new-menu-badge").value.trim(),
    is_favorite: document.getElementById("new-menu-fav").checked ? 1 : 0
  };
  const ok = await runAdminAction(addMenuBtn, "/api/admin/menu", "POST", payload, "Menu item added.");
  if (ok) addMenuForm.reset();
});

addGalForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const caption = document.getElementById("new-gal-caption").value.trim();
  const altText = document.getElementById("new-gal-alt").value.trim();
  const url = newGalUrl.value.trim();
  const payload = { caption, alt_text: altText };
  if (newGalData) payload.photo_data = newGalData;
  else if (url) payload.photo_url = url;
  const ok = await runAdminAction(addGalBtn, "/api/admin/gallery", "POST", payload, "Gallery photo added.");
  if (ok) {
    addGalForm.reset();
    newGalData = "";
    newGalPreview.hidden = true;
  }
});

addHlForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById("new-hl-title").value.trim(),
    icon_key: document.getElementById("new-hl-icon").value,
    description: document.getElementById("new-hl-desc").value.trim()
  };
  const url = document.getElementById("new-hl-url").value.trim();
  if (newHlData) payload.photo_data = newHlData;
  else if (url) payload.photo_url = url;
  const ok = await runAdminAction(addHlBtn, "/api/admin/highlights", "POST", payload, "Highlight card added.");
  if (ok) {
    addHlForm.reset();
    newHlData = "";
  }
});

addTeamForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("new-team-name").value.trim(),
    role: document.getElementById("new-team-role").value.trim()
  };
  const url = newTeamUrl.value.trim();
  if (newPhotoData) payload.photo_data = newPhotoData;
  else if (url) payload.photo_url = url;
  const ok = await runAdminAction(addTeamBtn, "/api/admin/team", "POST", payload, "Team member added.");
  if (ok) {
    addTeamForm.reset();
    newPhotoData = "";
    updateNewPreview("", "");
  }
});

addUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    username: document.getElementById("new-user-username").value.trim().toLowerCase(),
    display_name: document.getElementById("new-user-name").value.trim(),
    role: document.getElementById("new-user-role").value,
    password: document.getElementById("new-user-pw").value
  };
  const ok = await runAdminAction(addUserBtn, "/api/admin/users", "POST", payload, "Account created.");
  if (ok) addUserForm.reset();
});

changePwForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    current_password: document.getElementById("cur-pw").value,
    new_password: document.getElementById("next-pw").value
  };
  const ok = await runAdminAction(changePwBtn, "/api/admin/me/password", "POST", payload, "Password updated.");
  if (ok) changePwForm.reset();
});

dashboard.addEventListener("change", async (e) => {
  const teamFile = e.target.closest("input[data-edit-file]");
  if (teamFile && teamFile.files?.[0]) {
    const id = Number(teamFile.dataset.editFile);
    try {
      editPhotoData = await resizeImageFile(teamFile.files[0], 320, true);
      editClearPhoto = false;
      const preview = document.getElementById(`edit-preview-${id}`);
      const initials = document.getElementById(`edit-initials-${id}`);
      const urlIn = document.getElementById(`edit-url-${id}`);
      if (urlIn) urlIn.value = "";
      if (preview) { preview.src = editPhotoData; preview.hidden = false; }
      if (initials) initials.hidden = true;
    } catch (err) {
      showBanner(err.message, true);
      teamFile.value = "";
    }
    return;
  }

  const galFile = e.target.closest("input[data-edit-gal-file]");
  if (galFile && galFile.files?.[0]) {
    const id = Number(galFile.dataset.editGalFile);
    try {
      editGalData = await resizeImageFile(galFile.files[0], 1000, false);
      const urlIn = document.getElementById(`edit-gal-url-${id}`);
      const prev = document.getElementById(`edit-gal-preview-${id}`);
      if (urlIn) urlIn.value = "";
      if (prev) prev.src = editGalData;
    } catch (err) {
      showBanner(err.message, true);
      galFile.value = "";
    }
    return;
  }

  const hlFile = e.target.closest("input[data-edit-hl-file]");
  if (hlFile && hlFile.files?.[0]) {
    const id = Number(hlFile.dataset.editHlFile);
    try {
      editHlData = await resizeImageFile(hlFile.files[0], 800, false);
      const urlIn = document.getElementById(`edit-hl-url-${id}`);
      const prev = document.getElementById(`edit-hl-preview-${id}`);
      if (urlIn) urlIn.value = "";
      if (prev) { prev.src = editHlData; prev.hidden = false; }
    } catch (err) {
      showBanner(err.message, true);
      hlFile.value = "";
    }
  }
});

dashboard.addEventListener("input", (e) => {
  if (e.target.matches('input[id^="edit-gal-url-"]')) {
    editGalData = "";
    const id = e.target.id.replace("edit-gal-url-", "");
    const prev = document.getElementById(`edit-gal-preview-${id}`);
    if (prev && e.target.value.trim()) prev.src = e.target.value.trim();
  } else if (e.target.matches('input[id^="edit-hl-url-"]')) {
    editHlData = "";
    const id = e.target.id.replace("edit-hl-url-", "");
    const prev = document.getElementById(`edit-hl-preview-${id}`);
    if (prev) {
      const val = e.target.value.trim();
      if (val) { prev.src = val; prev.hidden = false; } else { prev.hidden = true; }
    }
  } else if (e.target.matches('input[id^="edit-url-"]')) {
    editPhotoData = "";
    editClearPhoto = false;
  }
});

dashboard.addEventListener("click", async (e) => {
  const filterBtn = e.target.closest("[data-admin-menu-filter]");
  if (filterBtn) {
    adminMenuFilter = filterBtn.dataset.adminMenuFilter;
    renderCategories(currentCategories);
    renderMenuList(currentMenu);
    return;
  }

  const btn = e.target.closest("button[data-action]");
  if (!btn || btn.disabled) return;
  const { action, id, status, read, target, dir } = btn.dataset;
  const numId = Number(id);

  // Categories
  if (action === "edit-cat") { editingCatId = numId; renderCategories(currentCategories); return; }
  if (action === "cancel-cat-edit") { editingCatId = null; renderCategories(currentCategories); return; }
  if (action === "save-cat") {
    const name = document.getElementById(`edit-cat-name-${numId}`)?.value.trim() || "";
    const icon = document.getElementById(`edit-cat-icon-${numId}`)?.value.trim() || "";
    editingCatId = null;
    await runAdminAction(btn, `/api/admin/categories/${numId}`, "PATCH", { name, icon }, "Category updated.");
    return;
  }
  if (action === "move-cat") {
    await swapSortOrder(btn, currentCategories, numId, dir, "/api/admin/categories");
    return;
  }
  if (action === "delete-cat") {
    if (confirm("Delete this category? (Only empty categories can be deleted.)")) {
      await runAdminAction(btn, `/api/admin/categories/${numId}`, "DELETE", null, "Category deleted.");
    }
    return;
  }

  // Menu items
  if (action === "edit-menu") { editingMenuId = numId; renderMenuList(currentMenu); return; }
  if (action === "cancel-menu-edit") { editingMenuId = null; renderMenuList(currentMenu); return; }
  if (action === "save-menu") {
    const payload = {
      name: document.getElementById(`edit-menu-name-${numId}`)?.value.trim() || "",
      category: document.getElementById(`edit-menu-cat-${numId}`)?.value || "",
      price: Number(document.getElementById(`edit-menu-price-${numId}`)?.value),
      description: document.getElementById(`edit-menu-desc-${numId}`)?.value.trim() || "",
      badge: document.getElementById(`edit-menu-badge-${numId}`)?.value.trim() || "",
      is_favorite: document.getElementById(`edit-menu-fav-${numId}`)?.checked ? 1 : 0
    };
    editingMenuId = null;
    await runAdminAction(btn, `/api/admin/menu/${numId}`, "PATCH", payload, "Menu item updated.");
    return;
  }
  if (action === "move-menu") {
    const list = adminMenuFilter === "all" ? currentMenu : currentMenu.filter((m) => m.category === adminMenuFilter);
    await swapSortOrder(btn, list, numId, dir, "/api/admin/menu");
    return;
  }
  if (action === "delete-menu") {
    if (confirm("Delete this menu item?")) {
      if (editingMenuId === numId) editingMenuId = null;
      await runAdminAction(btn, `/api/admin/menu/${numId}`, "DELETE", null, "Menu item deleted.");
    }
    return;
  }

  // Gallery
  if (action === "edit-gal") { editingGalId = numId; editGalData = ""; renderGalleryList(currentGallery); return; }
  if (action === "cancel-gal-edit") { editingGalId = null; editGalData = ""; renderGalleryList(currentGallery); return; }
  if (action === "save-gal") {
    const payload = {
      caption: document.getElementById(`edit-gal-cap-${numId}`)?.value.trim() || "",
      alt_text: document.getElementById(`edit-gal-alt-${numId}`)?.value.trim() || ""
    };
    if (editGalData) payload.photo_data = editGalData;
    else payload.photo_url = document.getElementById(`edit-gal-url-${numId}`)?.value.trim() || "";
    editingGalId = null;
    editGalData = "";
    await runAdminAction(btn, `/api/admin/gallery/${numId}`, "PATCH", payload, "Gallery photo updated.");
    return;
  }
  if (action === "move-gal") {
    await swapSortOrder(btn, currentGallery, numId, dir, "/api/admin/gallery");
    return;
  }
  if (action === "delete-gal") {
    if (confirm("Delete this gallery photo?")) {
      await runAdminAction(btn, `/api/admin/gallery/${numId}`, "DELETE", null, "Gallery photo deleted.");
    }
    return;
  }

  // Highlights
  if (action === "edit-hl") { editingHlId = numId; editHlData = ""; renderHighlightsList(currentHighlights); return; }
  if (action === "cancel-hl-edit") { editingHlId = null; editHlData = ""; renderHighlightsList(currentHighlights); return; }
  if (action === "save-hl") {
    const payload = {
      title: document.getElementById(`edit-hl-title-${numId}`)?.value.trim() || "",
      icon_key: document.getElementById(`edit-hl-icon-${numId}`)?.value || "coffee",
      description: document.getElementById(`edit-hl-desc-${numId}`)?.value.trim() || ""
    };
    if (editHlData) payload.photo_data = editHlData;
    else payload.photo_url = document.getElementById(`edit-hl-url-${numId}`)?.value.trim() || "";
    editingHlId = null;
    editHlData = "";
    await runAdminAction(btn, `/api/admin/highlights/${numId}`, "PATCH", payload, "Highlight card updated.");
    return;
  }
  if (action === "move-hl") {
    await swapSortOrder(btn, currentHighlights, numId, dir, "/api/admin/highlights");
    return;
  }
  if (action === "delete-hl") {
    if (confirm("Delete this highlight card?")) {
      await runAdminAction(btn, `/api/admin/highlights/${numId}`, "DELETE", null, "Highlight card deleted.");
    }
    return;
  }

  // Team
  if (action === "edit-member") { editingMemberId = numId; editPhotoData = ""; editClearPhoto = false; renderTeamList(currentTeam); return; }
  if (action === "cancel-edit") { editingMemberId = null; editPhotoData = ""; editClearPhoto = false; renderTeamList(currentTeam); return; }
  if (action === "clear-member-photo") {
    editPhotoData = "";
    editClearPhoto = true;
    const p = document.getElementById(`edit-preview-${numId}`);
    const ini = document.getElementById(`edit-initials-${numId}`);
    const u = document.getElementById(`edit-url-${numId}`);
    const f = document.getElementById(`edit-file-${numId}`);
    if (u) u.value = "";
    if (f) f.value = "";
    if (p) { p.removeAttribute("src"); p.hidden = true; }
    if (ini) ini.hidden = false;
    return;
  }
  if (action === "save-member") {
    const payload = {
      name: document.getElementById(`edit-name-${numId}`)?.value.trim() || "",
      role: document.getElementById(`edit-role-${numId}`)?.value.trim() || ""
    };
    if (editPhotoData) payload.photo_data = editPhotoData;
    else if (editClearPhoto) payload.clear_photo = true;
    else payload.photo_url = document.getElementById(`edit-url-${numId}`)?.value.trim() || "";
    editingMemberId = null;
    editPhotoData = "";
    editClearPhoto = false;
    await runAdminAction(btn, `/api/admin/team/${numId}`, "PATCH", payload, "Team member updated.");
    return;
  }
  if (action === "move-member") {
    await swapSortOrder(btn, currentTeam, numId, dir, "/api/admin/team");
    return;
  }
  if (action === "delete-member") {
    if (confirm("Remove this team member?")) {
      if (editingMemberId === numId) editingMemberId = null;
      await runAdminAction(btn, `/api/admin/team/${numId}`, "DELETE", null, "Team member removed.");
    }
    return;
  }

  // Users (Owner)
  if (action === "edit-user") { editingUserId = numId; renderUsersAndAudit(currentUsers, currentAuditLogs); return; }
  if (action === "cancel-user-edit") { editingUserId = null; renderUsersAndAudit(currentUsers, currentAuditLogs); return; }
  if (action === "save-user") {
    const payload = {
      display_name: document.getElementById(`edit-u-name-${numId}`)?.value.trim() || "",
      role: document.getElementById(`edit-u-role-${numId}`)?.value || "staff",
      is_active: document.getElementById(`edit-u-active-${numId}`)?.checked ? 1 : 0
    };
    const newPw = document.getElementById(`edit-u-pw-${numId}`)?.value || "";
    if (newPw) payload.password = newPw;
    editingUserId = null;
    await runAdminAction(btn, `/api/admin/users/${numId}`, "PATCH", payload, "User updated.");
    return;
  }
  if (action === "delete-user") {
    if (confirm("Delete this staff/manager account permanently?")) {
      await runAdminAction(btn, `/api/admin/users/${numId}`, "DELETE", null, "User deleted.");
    }
    return;
  }

  // Reviews, Messages, Subscribers
  if (action === "more" && target && limits[target] !== undefined) {
    limits[target] += 100;
    loadDashboard();
    return;
  }
  if (action === "toggle-review") runAdminAction(btn, `/api/admin/reviews/${numId}`, "PATCH", { status });
  else if (action === "delete-review" && confirm("Delete this review permanently?")) runAdminAction(btn, `/api/admin/reviews/${numId}`, "DELETE");
  else if (action === "toggle-message") runAdminAction(btn, `/api/admin/messages/${numId}`, "PATCH", { is_read: Number(read) });
  else if (action === "delete-message" && confirm("Delete this contact message permanently?")) runAdminAction(btn, `/api/admin/messages/${numId}`, "DELETE");
  else if (action === "delete-subscriber" && confirm("Remove this subscriber?")) runAdminAction(btn, `/api/admin/subscribers/${numId}`, "DELETE");
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.hidden = true;
  loginBtn.disabled = true;
  const orig = loginBtn.textContent;
  loginBtn.textContent = "Logging in...";
  try {
    const username = document.getElementById("admin-username").value.trim().toLowerCase();
    const password = document.getElementById("admin-password").value;
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok || !data.token) {
      throw new Error(data.error || "Invalid username or password.");
    }
    adminToken = data.token;
    sessionStorage.setItem("adminToken", adminToken);
    loginForm.reset();
    document.getElementById("admin-username").value = "owner";
    await loadDashboard();
  } catch (err) {
    loginError.textContent = err.message || "Could not sign in.";
    loginError.hidden = false;
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = orig;
  }
});

logoutBtn.addEventListener("click", async () => {
  if (adminToken) {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
  }
  showLoggedOut();
  location.reload();
});

if (adminToken) {
  loadDashboard().catch(() => showLoggedOut());
}
