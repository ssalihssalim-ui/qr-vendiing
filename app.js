const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authSubmit = document.getElementById("authSubmit");
const authError = document.getElementById("authError");
const nameField = document.getElementById("nameField");
const switchAuth = document.getElementById("switchAuth");
const switchPrompt = document.getElementById("switchPrompt");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");

let isRegisterMode = false;
let auth = null;
let db = null;
let currentUser = null;
let demoMode = false;
const MAX_PRODUCT_IMAGE_DATA_URL_LENGTH = 120 * 1024;
const MAX_CATEGORY_ICON_DATA_URL_LENGTH = 48 * 1024;
const MAX_MENU_DOCUMENT_JSON_BYTES = 650 * 1024;
const MENU_DESIGNS = [
  {
    id: "wood-orange",
    familyId: "wood-orange",
    name: "Crème & terracotta",
    bg: "#f7f4ee",
    surface: "#fffefa",
    surfaceAlt: "#f0e9dd",
    text: "#25231f",
    muted: "#756f65",
    line: "#e7dfd2",
    radius: "18px",
    shadow: "0 12px 32px rgba(52,42,29,.08)",
    accent: "#bd5e32",
    accentInk: "#ffffff"
  },
  {
    id: "noir-red",
    familyId: "noir-red",
    name: "Noir & bordeaux",
    bg: "#171819",
    surface: "#222426",
    surfaceAlt: "#2c2f31",
    text: "#f5f3ef",
    muted: "#b4b0aa",
    line: "#3b3e40",
    radius: "18px",
    shadow: "0 16px 40px rgba(0,0,0,.22)",
    accent: "#c65b65",
    accentInk: "#ffffff"
  }
];
const BUSINESS_TYPES = {
  snack: { label: "Snack / Fast food" },
  restaurant: { label: "Restaurant" },
  bar: { label: "Bar / Café" },
  office: { label: "Office / Services" },
  pharmacy: { label: "Pharmacy" },
  eyewear: { label: "Eyewear / Sunglasses" }
};
const PUBLIC_MENU_COPY = {
  fr: {
    language: "Langue",
    categories: "Catégories",
    allCategories: "Tout",
    configurationError: "Ce menu est temporairement indisponible. Vérifiez la configuration du site et de Firebase.",
    viewCart: "Voir le panier",
    cartTitle: "Votre commande",
    cartSubtitle: "Vérifiez vos articles",
    item: "article",
    items: "articles",
    total: "Total à payer",
    emptyCart: "Ajoutez des produits pour composer votre commande.",
    orderViaWhatsApp: "Commander sur WhatsApp",
    addProducts: "Ajouter des produits",
    whatsappNotConfigured: "WhatsApp non configuré",
    whatsappNote: "WhatsApp s’ouvrira avec votre commande. Confirmez l’envoi dans WhatsApp ; aucun paiement n’est effectué ici.",
    emptyMenu: "Aucun produit dans ce menu pour le moment.",
    unavailable: "Menu introuvable. Vérifiez le lien QR ou republiez-le depuis le tableau de bord.",
    addToOrder: (name) => `Ajouter ${name} à la commande`,
    removeOne: "Retirer un article",
    addOne: "Ajouter un article",
    orderIntro: (name) => `Bonjour, je souhaite commander depuis le menu ${name} :`,
    totalLabel: "Total",
    logoAlt: (name) => `Logo de ${name}`,
    bannerAlt: (name) => `Bannière du menu de ${name}`,
    defaultCategory: "Menu",
  },
  en: {
    language: "Language",
    categories: "Categories",
    allCategories: "All",
    configurationError: "This menu is temporarily unavailable. Check the site and Firebase configuration.",
    viewCart: "View order",
    cartTitle: "Your order",
    cartSubtitle: "Review your items",
    item: "item",
    items: "items",
    total: "Total to pay",
    emptyCart: "Add products to build your order.",
    orderViaWhatsApp: "Order via WhatsApp",
    addProducts: "Add products",
    whatsappNotConfigured: "WhatsApp not configured",
    whatsappNote: "WhatsApp will open with your order. Confirm sending in WhatsApp; no payment is processed here.",
    emptyMenu: "There are no products in this menu yet.",
    unavailable: "Menu not found. Check the QR link or republish it from the dashboard.",
    addToOrder: (name) => `Add ${name} to your order`,
    removeOne: "Remove one item",
    addOne: "Add one item",
    orderIntro: (name) => `Hello, I would like to order from the menu ${name}:`,
    totalLabel: "Total",
    logoAlt: (name) => `${name} logo`,
    bannerAlt: (name) => `${name} menu banner`,
    defaultCategory: "Menu",
  },
  ar: {
    language: "اللغة",
    categories: "الفئات",
    allCategories: "الكل",
    configurationError: "القائمة غير متاحة مؤقتاً. تحقق من إعدادات الموقع وFirebase.",
    viewCart: "عرض الطلب",
    cartTitle: "طلبك",
    cartSubtitle: "راجع المنتجات",
    item: "عنصر",
    items: "عناصر",
    total: "المجموع المطلوب",
    emptyCart: "أضف المنتجات لبدء طلبك.",
    orderViaWhatsApp: "اطلب عبر واتساب",
    addProducts: "أضف منتجات",
    whatsappNotConfigured: "واتساب غير مُعد",
    whatsappNote: "سيُفتح واتساب مع طلبك. أكّد الإرسال في واتساب؛ لا تتم معالجة الدفع هنا.",
    emptyMenu: "لا توجد منتجات في هذه القائمة حالياً.",
    unavailable: "القائمة غير موجودة. تحقق من رابط QR أو أعد نشرها من لوحة التحكم.",
    addToOrder: (name) => `أضف ${name} إلى الطلب`,
    removeOne: "إزالة عنصر واحد",
    addOne: "إضافة عنصر واحد",
    orderIntro: (name) => `مرحباً، أود الطلب من قائمة ${name}:`,
    totalLabel: "المجموع",
    logoAlt: (name) => `شعار ${name}`,
    bannerAlt: (name) => `صورة قائمة ${name}`,
    defaultCategory: "القائمة",
  }
};
const publicMenuId = new URL(window.location.href).searchParams.get("menu");
const publicMenuLanguageStorageKey = publicMenuId
  ? `nexaPublicMenuLanguage:${publicMenuId}`
  : "nexaPublicMenuLanguage";
const savedPublicMenuLanguage = localStorage.getItem(publicMenuLanguageStorageKey);
let publicMenuLanguage = Object.prototype.hasOwnProperty.call(PUBLIC_MENU_COPY, savedPublicMenuLanguage)
  ? savedPublicMenuLanguage
  : "fr";

function getPublicMenuCopy() {
  return PUBLIC_MENU_COPY[publicMenuLanguage] || PUBLIC_MENU_COPY.fr;
}

function getLocalizedText(arabicText, defaultText) {
  const translation = publicMenuLanguage === "ar" && typeof arabicText === "string"
    ? arabicText.trim()
    : "";
  return translation || String(defaultText || "");
}

function getLocalizedMenuName(menu) {
  return getLocalizedText(menu.nameAr, menu.name);
}

function getLocalizedProductName(product) {
  return getLocalizedText(product.nameAr, product.name || "Product");
}

function getLocalizedProductDescription(product) {
  return getLocalizedText(product.descriptionAr, product.description || "");
}

function getLocalizedCategoryName(category, menu) {
  const translations = menu.categoryTranslations && typeof menu.categoryTranslations === "object"
    ? menu.categoryTranslations
    : {};
  return getLocalizedText(translations[category], category);
}

const state = {
  clients: [],
  sales: [],
  qrs: [],
  menus: []
};

function firebaseConfigured() {
  return Boolean(
    window.firebaseConfig
    && typeof window.firebaseConfig.apiKey === "string"
    && window.firebaseConfig.apiKey.trim()
    && typeof window.firebaseConfig.projectId === "string"
    && window.firebaseConfig.projectId.trim()
  );
}

function showPublicMenuFailure(message) {
  activePublicMenu = null;
  publicCart.clear();
  authScreen.classList.add("hidden");
  appScreen.classList.add("hidden");
  document.body.classList.add("public-menu-active");
  document.body.classList.remove("public-menu-dark");
  document.getElementById("publicMenuScreen").classList.remove("hidden");
  document.getElementById("publicMenuName").textContent = message;
  document.getElementById("publicMenuProducts").innerHTML =
    `<div class="empty-state">${escapeHtml(message)}</div>`;
  renderPublicCart([]);
}

function showStartupFailure(message) {
  const menuId = new URL(window.location.href).searchParams.get("menu");
  if (menuId) {
    showPublicMenuFailure(getPublicMenuCopy().configurationError);
    return;
  }
  showAuth();
  authSubmit.disabled = true;
  switchAuth.disabled = true;
  authError.textContent = message;
}

function initializeFirebase() {
  const params = new URL(window.location.href).searchParams;
  const menuId = params.get("menu");
  const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  if (params.get("demo") === "1" && isLocalHost) {
    try {
      demoMode = true;
      loadDemoData();
      if (menuId) {
        handlePublicMenu(menuId).catch((error) => {
          showPublicMenuFailure(getPublicMenuCopy().configurationError);
          showToast(`Could not load menu: ${error.message}`);
        });
      } else {
        showAuth();
        handlePublicQrScan();
      }
    } catch (error) {
      showStartupFailure(`Could not start local demo: ${error.message}`);
    }
    return;
  }

  if (!firebaseConfigured()) {
    showStartupFailure("Firebase is not configured. Check firebase-config.js before deploying this site.");
    return;
  }

  if (!window.firebase || typeof firebase.initializeApp !== "function") {
    showStartupFailure("Firebase could not be loaded. Check your internet connection and reload the site.");
    return;
  }

  try {
    firebase.initializeApp(window.firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();

    auth.onAuthStateChanged(async (user) => {
      if (menuId) {
        try {
          await handlePublicMenu(menuId);
        } catch (error) {
          showPublicMenuFailure(getPublicMenuCopy().configurationError);
          showToast(`Could not load menu: ${error.message}`);
        }
        return;
      }

      if (user) {
        currentUser = user;
        try {
          await loadCloudData();
          showApp();
        } catch (error) {
          currentUser = null;
          showAuth();
          authError.textContent = `Could not load your workspace: ${error.message}`;
        }
      } else {
        currentUser = null;
        showAuth();
        handlePublicQrScan();
      }
    }, (error) => {
      currentUser = null;
      if (menuId) {
        showPublicMenuFailure(getPublicMenuCopy().configurationError);
      } else {
        showAuth();
        authError.textContent = `Could not connect to Firebase: ${error.message}`;
      }
    });
  } catch (error) {
    showStartupFailure(`Could not initialize Firebase: ${error.message}`);
  }
}

function loadDemoData() {
  const saved = localStorage.getItem("nexaDemoData");
  if (saved) {
    Object.assign(state, JSON.parse(saved));
    if (!Array.isArray(state.menus)) state.menus = [];
  } else {
    state.clients = [
      { id: "1", name: "Maya Collins", email: "maya@lumon.co", company: "Lumon Studio", createdAt: new Date().toISOString() },
      { id: "2", name: "Theo Martin", email: "theo@north.co", company: "North & Co.", createdAt: new Date().toISOString() }
    ];
    state.sales = [
      { id: "1", client: "Lumon Studio", amount: 850, description: "Brand campaign", createdAt: new Date().toISOString() },
      { id: "2", client: "North & Co.", amount: 1200, description: "Digital package", createdAt: new Date().toISOString() }
    ];
    saveDemoData();
  }
}

function saveDemoData() {
  localStorage.setItem("nexaDemoData", JSON.stringify(state));
}

async function loadCloudData() {
  if (!db || !currentUser) return;
  const userRef = db.collection("users").doc(currentUser.uid);
  const [clientsSnap, salesSnap, qrSnap, menusSnap] = await Promise.all([
    userRef.collection("clients").orderBy("createdAt", "desc").get(),
    userRef.collection("sales").orderBy("createdAt", "desc").get(),
    userRef.collection("qrs").orderBy("createdAt", "desc").get(),
    userRef.collection("menus").orderBy("createdAt", "desc").get()
  ]);
  state.clients = clientsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  state.sales = salesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  state.qrs = qrSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  state.menus = menusSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

function menuPublicationSignature(menu) {
  const categoryIcons = menu.categoryIcons && typeof menu.categoryIcons === "object"
    ? menu.categoryIcons
    : {};
  const categoryTranslations = menu.categoryTranslations && typeof menu.categoryTranslations === "object"
    ? menu.categoryTranslations
    : {};
  const products = Array.isArray(menu.products) ? menu.products : [];
  return JSON.stringify({
    name: menu.name || "",
    nameAr: menu.nameAr || "",
    whatsapp: menu.whatsapp || "",
    logoUrl: menu.logoUrl || "",
    bannerUrl: menu.bannerUrl || "",
    categoryIcons: Object.keys(categoryIcons).sort().map((category) => {
      const icon = categoryIcons[category];
      return [category, typeof icon === "string" ? icon : icon && icon.imageUrl || ""];
    }),
    categoryTranslations: Object.keys(categoryTranslations).sort().map((category) =>
      [category, categoryTranslations[category] || ""]
    ),
    storeType: menu.storeType || "",
    designId: menu.designId || "",
    theme: menu.theme || "",
    qrId: menu.qrId || "",
    products: products.map((product) => ({
      id: product.id || "",
      name: product.name || "",
      nameAr: product.nameAr || "",
      description: product.description || "",
      descriptionAr: product.descriptionAr || "",
      category: product.category || "",
      price: Number(product.price || 0),
      imageUrl: product.imageUrl || "",
      imagePath: product.imagePath || ""
    }))
  });
}

function qrPublicationSignature(qr) {
  return JSON.stringify({
    name: qr.name || "",
    menuId: qr.menuId || "",
    configured: !!qr.configured,
    url: qr.url || ""
  });
}

async function syncPublicRecords() {
  if (!db || !currentUser) return 0;
  const [publicMenuSnapshots, publicQrSnapshots] = await Promise.all([
    Promise.all(state.menus.map((menu) => db.collection("publicMenus").doc(menu.id).get())),
    Promise.all(state.qrs.map((qr) => db.collection("qrCodes").doc(qr.id).get()))
  ]);
  const writes = [];
  state.menus.forEach((menu, index) => {
    const snapshot = publicMenuSnapshots[index];
    if (snapshot.exists && menuPublicationSignature(menu) === menuPublicationSignature(snapshot.data())) return;
    const { id, ...menuData } = menu;
    writes.push({
      reference: db.collection("publicMenus").doc(id),
      data: { ...menuData, ownerUid: currentUser.uid }
    });
  });
  state.qrs.forEach((qr, index) => {
    const snapshot = publicQrSnapshots[index];
    if (snapshot.exists && qrPublicationSignature(qr) === qrPublicationSignature(snapshot.data())) return;
    const { id, ...qrData } = qr;
    writes.push({
      reference: db.collection("qrCodes").doc(id),
      data: { ...qrData, ownerUid: currentUser.uid }
    });
  });
  for (let offset = 0; offset < writes.length; offset += 400) {
    const batch = db.batch();
    writes.slice(offset, offset + 400).forEach(({ reference, data }) => {
      batch.set(reference, data, { merge: true });
    });
    await batch.commit();
  }
  return writes.length;
}

switchAuth.addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  authError.textContent = "";
  nameField.classList.toggle("hidden", !isRegisterMode);
  fullName.required = isRegisterMode;
  password.autocomplete = isRegisterMode ? "new-password" : "current-password";
  authTitle.textContent = isRegisterMode ? "Create your account" : "Sign in to Nexa";
  authSubtitle.textContent = isRegisterMode ? "Start managing your agency today." : "Continue to your agency workspace.";
  authSubmit.textContent = isRegisterMode ? "Create account" : "Sign in";
  switchPrompt.textContent = isRegisterMode ? "Already have an account?" : "New to Nexa?";
  switchAuth.textContent = isRegisterMode ? "Sign in" : "Create an account";
});

document.getElementById("togglePassword").addEventListener("click", (event) => {
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  event.currentTarget.textContent = show ? "Hide" : "Show";
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authError.textContent = "";
  authSubmit.disabled = true;

  try {
    if (demoMode) {
      if (isRegisterMode && !fullName.value.trim()) throw new Error("Please enter your full name.");
      currentUser = {
        uid: "demo-user",
        displayName: isRegisterMode ? fullName.value.trim() : "Alex Morgan",
        email: email.value.trim()
      };
      showApp();
    } else {
      if (isRegisterMode) {
        const credential = await auth.createUserWithEmailAndPassword(email.value.trim(), password.value);
        await credential.user.updateProfile({ displayName: fullName.value.trim() });
        await db.collection("users").doc(credential.user.uid).set({
          name: fullName.value.trim(),
          email: email.value.trim(),
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      } else {
        await auth.signInWithEmailAndPassword(email.value.trim(), password.value);
      }
    }
  } catch (error) {
    authError.textContent = readableAuthError(error);
  } finally {
    authSubmit.disabled = false;
  }
});

function readableAuthError(error) {
  const messages = {
    "auth/email-already-in-use": "This email is already registered.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account found for this email.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/weak-password": "Password must contain at least 6 characters."
  };
  return messages[error.code] || error.message || "Something went wrong. Please try again.";
}

document.getElementById("logoutButton").addEventListener("click", async () => {
  if (demoMode) {
    currentUser = null;
    showAuth();
  } else if (auth) {
    await auth.signOut();
  }
});

function showAuth() {
  document.body.classList.remove("public-menu-active", "public-menu-dark");
  authScreen.classList.remove("hidden");
  appScreen.classList.add("hidden");
  authForm.reset();
  authError.textContent = "";
}

function showApp() {
  document.body.classList.remove("public-menu-active", "public-menu-dark");
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  const name = currentUser.displayName || currentUser.email || "Alex Morgan";
  document.getElementById("profileName").textContent = name;
  document.getElementById("welcomeName").textContent = name.split(" ")[0];
  document.getElementById("profileAvatar").textContent = initials(name);
  renderAll();
  handleQrScan();
  if (!demoMode && db && currentUser) {
    syncPublicRecords()
      .then((count) => {
        if (count) showToast("Menu and QR publication synchronized");
      })
      .catch((error) => showToast(`Could not restore public menus: ${error.message}`));
  }
}

document.querySelectorAll(".nav-item[data-page]").forEach((button) => {
  button.addEventListener("click", () => openPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => openPage(button.dataset.go));
});

function openPage(page) {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.page === page));
  document.querySelectorAll(".page").forEach((panel) => panel.classList.remove("active"));
  const target = document.getElementById(`page${page.charAt(0).toUpperCase()}${page.slice(1)}`);
  if (target) target.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function renderAll() {
  renderMetrics();
  renderRecentClients();
  renderClients();
  renderSales();
  renderQrHistory();
  renderDashboardQr();
  renderMenus();
}

function renderMetrics() {
  document.getElementById("clientCount").textContent = state.clients.length;
  document.getElementById("qrCount").textContent = state.qrs.length;
  const total = state.sales.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
  document.getElementById("salesTotal").textContent = formatCurrency(total);
}

function formatCurrency(amount) {
  return `${new Intl.NumberFormat("fr-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(amount) || 0)} DH`;
}

function formatDate(value) {
  if (!value) return "Just now";
  const date = value.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? "Just now" : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function renderRecentClients() {
  const container = document.getElementById("recentClients");
  if (!state.clients.length) {
    container.innerHTML = '<div class="empty-state">No clients yet. Add your first client.</div>';
    return;
  }
  container.innerHTML = `<table><thead><tr><th>Client</th><th>Company</th><th>Added</th><th>Status</th></tr></thead><tbody>${state.clients.slice(0, 5).map((client) => `
    <tr>
      <td><div class="client-cell"><div class="client-avatar">${initials(client.name)}</div><div><strong>${escapeHtml(client.name)}</strong><small>${escapeHtml(client.email)}</small></div></div></td>
      <td>${escapeHtml(client.company || "-")}</td>
      <td>${formatDate(client.createdAt)}</td>
      <td><span class="status">Active</span></td>
    </tr>`).join("")}</tbody></table>`;
}

function renderClients() {
  const container = document.getElementById("clientsTable");
  if (!state.clients.length) {
    container.innerHTML = '<div class="empty-state">No clients yet. Add your first client.</div>';
    return;
  }
  container.innerHTML = `<table><thead><tr><th>Client</th><th>Company</th><th>Added</th><th>Status</th><th>Actions</th></tr></thead><tbody>${state.clients.map((client) => `
    <tr>
      <td><div class="client-cell"><div class="client-avatar">${initials(client.name)}</div><div><strong>${escapeHtml(client.name)}</strong><small>${escapeHtml(client.email)}</small></div></div></td>
      <td>${escapeHtml(client.company || "-")}</td>
      <td>${formatDate(client.createdAt)}</td>
      <td><span class="status">Active</span></td>
      <td>${recordActions("clients", client.id)}</td>
    </tr>`).join("")}</tbody></table>`;
}

function renderSales() {
  const container = document.getElementById("salesTable");
  if (!state.sales.length) {
    container.innerHTML = '<div class="empty-state">No sales recorded yet.</div>';
    return;
  }
  container.innerHTML = `<table><thead><tr><th>Client</th><th>Description</th><th>Date</th><th>Amount</th><th>Actions</th></tr></thead><tbody>${state.sales.map((sale) => `
    <tr><td><strong>${escapeHtml(sale.client)}</strong></td><td>${escapeHtml(sale.description || "-")}</td><td>${formatDate(sale.createdAt)}</td><td><strong>${formatCurrency(sale.amount)}</strong></td><td>${recordActions("sales", sale.id)}</td></tr>
  `).join("")}</tbody></table>`;
}

function renderMenus() {
  const container = document.getElementById("menusList");
  if (!state.menus.length) {
    container.innerHTML = '<div class="panel empty-state">No menus yet. Create your first touch-friendly menu.</div>';
    return;
  }

  container.innerHTML = state.menus.map((menu, index) => {
    const products = Array.isArray(menu.products) ? menu.products : [];
    const businessType = BUSINESS_TYPES[menu.storeType] || BUSINESS_TYPES.restaurant;
    return `<article class="panel menu-card">
      <div class="menu-card-heading">
        <div><p class="eyebrow">${escapeHtml(businessType.label)}</p><h2>${escapeHtml(menu.name)}</h2><small>${products.length} products</small></div>
        <div class="menu-card-actions">
          <button class="text-button" type="button" data-republish-menu="${index}" title="Republish products, categories, logo and photos to the public QR page">Republish QR</button>
          <button class="text-button" type="button" data-edit-menu="${index}">Edit</button>
          <button class="text-button danger-button" type="button" data-delete-menu="${index}">Delete</button>
        </div>
      </div>
      <div class="menu-card-content">
        <div class="menu-card-products">${products.slice(0, 4).map((product) => `
          <div class="menu-card-product"><span>${escapeHtml(product.name)}</span><strong>${formatCurrency(product.price)}</strong></div>
        `).join("")}${products.length > 4 ? `<small>+ ${products.length - 4} more</small>` : ""}</div>
        <div class="menu-card-qr"><div id="menuQr${index}"></div><button class="text-button" type="button" data-download-menu-qr="${index}">Download QR</button></div>
      </div>
    </article>`;
  }).join("");

  state.menus.forEach((menu, index) => {
    const record = state.qrs.find((qr) => qr.id === menu.qrId);
    if (record) {
      renderQrCode(document.getElementById(`menuQr${index}`), record, 100);
    }
  });
}

const menuModal = document.getElementById("menuModal");
const menuLogoInput = document.getElementById("menuLogoInput");
const menuLogoPreview = document.getElementById("menuLogoPreview");
const removeMenuLogoButton = document.getElementById("removeMenuLogo");
let categoryIconFiles = new Map();
let removedCategoryIcons = new Set();
let categoryIconPreviewUrls = new Set();
let categoryArabicTranslations = new Map();
document.getElementById("addMenuButton").addEventListener("click", () => openMenuModal());
document.getElementById("addProductButton").addEventListener("click", () => addMenuProductField());
menuModal.addEventListener("close", resetCategoryIconEditorState);
menuLogoInput.addEventListener("change", () => {
  const file = menuLogoInput.files && menuLogoInput.files[0];
  if (!file) return;
  if (menuLogoPreview.dataset.objectUrl) URL.revokeObjectURL(menuLogoPreview.dataset.objectUrl);
  menuLogoPreview.dataset.objectUrl = URL.createObjectURL(file);
  menuLogoPreview.src = menuLogoPreview.dataset.objectUrl;
  menuLogoPreview.hidden = false;
  removeMenuLogoButton.hidden = false;
  menuLogoInput.dataset.removeLogo = "false";
});
removeMenuLogoButton.addEventListener("click", () => {
  const currentMenu = state.menus.find((item) => item.id === document.getElementById("menuRecordId").value);
  menuLogoInput.value = "";
  menuLogoInput.dataset.removeLogo = currentMenu && currentMenu.logoUrl ? "true" : "false";
  if (menuLogoPreview.dataset.objectUrl) {
    URL.revokeObjectURL(menuLogoPreview.dataset.objectUrl);
    delete menuLogoPreview.dataset.objectUrl;
  }
  menuLogoPreview.removeAttribute("src");
  menuLogoPreview.hidden = true;
  removeMenuLogoButton.hidden = true;
});
function openMenuModal(menu) {
  resetCategoryIconEditorState();
  const form = document.getElementById("menuForm");
  form.reset();
  document.getElementById("menuRecordId").value = menu ? menu.id : "";
  document.getElementById("menuModalTitle").textContent = menu ? "Edit menu" : "Create a menu";
  document.getElementById("saveMenuButton").textContent = menu ? "Save changes" : "Save menu & create QR";
  menuLogoInput.value = "";
  menuLogoInput.dataset.removeLogo = "false";
  if (menuLogoPreview.dataset.objectUrl) {
    URL.revokeObjectURL(menuLogoPreview.dataset.objectUrl);
    delete menuLogoPreview.dataset.objectUrl;
  }
  if (menu && menu.logoUrl) {
    menuLogoPreview.src = menu.logoUrl;
    menuLogoPreview.hidden = false;
    removeMenuLogoButton.hidden = false;
  } else {
    menuLogoPreview.removeAttribute("src");
    menuLogoPreview.hidden = true;
    removeMenuLogoButton.hidden = true;
  }
  const businessTypeId = menu && BUSINESS_TYPES[menu.storeType] ? menu.storeType : "restaurant";
  document.getElementById("menuBusinessType").value = businessTypeId;
  const selectedDesignId = menu && MENU_DESIGNS.some((design) => design.id === menu.designId)
    ? menu.designId
    : MENU_DESIGNS[0].id;
  form.querySelectorAll('input[name="menuDesign"]').forEach((input) => {
    input.checked = input.value === selectedDesignId;
  });
  const fields = document.getElementById("menuProductFields");
  fields.replaceChildren();

  document.getElementById("menuNameAr").value = menu ? menu.nameAr || "" : "";
  categoryArabicTranslations = new Map(
    Object.entries(menu && menu.categoryTranslations && typeof menu.categoryTranslations === "object"
      ? menu.categoryTranslations
      : {})
  );
  if (menu) {
    document.getElementById("menuName").value = menu.name;
    const savedWhatsApp = normalizeWhatsAppPhone(menu.whatsapp);
    document.getElementById("menuWhatsApp").value = savedWhatsApp ? `+${savedWhatsApp}` : "";
    (menu.products || []).forEach((product) => addMenuProductField(product));
  } else {
    addMenuProductField();
  }
  renderCategoryIconFields();
  menuModal.showModal();
}

function resetCategoryIconEditorState() {
  categoryIconPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
  categoryIconPreviewUrls.clear();
  categoryIconFiles.clear();
  removedCategoryIcons.clear();
  categoryArabicTranslations.clear();
}

function renderCategoryIconFields() {
  const container = document.getElementById("menuCategoryIconFields");
  categoryIconPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
  categoryIconPreviewUrls.clear();
  container.replaceChildren();

  const categories = [...new Set(
    [...document.querySelectorAll("#menuProductFields .product-category")]
      .map((input) => input.value.trim())
      .filter(Boolean)
  )];
  if (!categories.length) {
    const empty = document.createElement("small");
    empty.className = "category-icon-empty";
    empty.textContent = "Add category names to products to upload their icons.";
    container.appendChild(empty);
    refreshCategoryIconUploadButtons();
    return;
  }

  const menuId = document.getElementById("menuRecordId").value;
  const menu = state.menus.find((item) => item.id === menuId);
  const savedIcons = menu && menu.categoryIcons && typeof menu.categoryIcons === "object"
    ? menu.categoryIcons
    : {};

  categories.forEach((category) => {
    const row = document.createElement("div");
    row.className = "category-icon-row";
    const label = document.createElement("div");
    label.className = "category-icon-label";
    const name = document.createElement("strong");
    name.textContent = category;
    const hint = document.createElement("small");
    hint.textContent = "Optional category icon";
    label.append(name, hint);

    const arabicName = document.createElement("input");
    arabicName.className = "category-arabic-translation";
    arabicName.type = "text";
    arabicName.lang = "ar";
    arabicName.dir = "rtl";
    arabicName.placeholder = "Arabic category name";
    arabicName.setAttribute("aria-label", `Arabic name for category ${category}`);
    arabicName.value = categoryArabicTranslations.get(category) || "";
    arabicName.addEventListener("input", () => {
      categoryArabicTranslations.set(category, arabicName.value.trim());
    });

    const preview = document.createElement("img");
    preview.className = "category-icon-preview";
    preview.alt = "";
    const file = categoryIconFiles.get(category);
    const savedIconUrl = typeof savedIcons[category] === "string" ? savedIcons[category] : "";
    const previewUrl = file
      ? URL.createObjectURL(file)
      : removedCategoryIcons.has(category) ? "" : savedIconUrl;
    if (file) categoryIconPreviewUrls.add(previewUrl);
    if (previewUrl) {
      preview.src = previewUrl;
      preview.hidden = false;
    } else {
      preview.hidden = true;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.setAttribute("aria-label", `Upload icon for ${category}`);
    input.addEventListener("change", () => {
      const selectedFile = input.files && input.files[0];
      if (!selectedFile) return;
      categoryIconFiles.set(category, selectedFile);
      removedCategoryIcons.delete(category);
      renderCategoryIconFields();
    });

    const removeButton = document.createElement("button");
    removeButton.className = "text-button danger-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove icon";
    removeButton.hidden = !previewUrl;
    removeButton.addEventListener("click", () => {
      categoryIconFiles.delete(category);
      removedCategoryIcons.add(category);
      renderCategoryIconFields();
    });

    row.append(label, arabicName, preview, input, removeButton);
    container.appendChild(row);
  });
  refreshCategoryIconUploadButtons();
}

function refreshCategoryIconUploadButtons() {
  const menuId = document.getElementById("menuRecordId").value;
  const menu = state.menus.find((item) => item.id === menuId);
  const savedIcons = menu && menu.categoryIcons && typeof menu.categoryIcons === "object"
    ? menu.categoryIcons
    : {};
  const seenCategories = new Set();

  document.querySelectorAll(".product-category-control").forEach((control) => {
    const category = control.querySelector(".product-category").value.trim();
    const button = control.querySelector(".product-category-icon-button");
    const shared = control.querySelector(".product-category-icon-shared");
    const hasIcon = categoryIconFiles.has(category)
      || (!removedCategoryIcons.has(category) && typeof savedIcons[category] === "string" && !!savedIcons[category]);
    const isDuplicate = !!category && seenCategories.has(category);
    if (category) seenCategories.add(category);

    button.disabled = !category;
    button.hidden = isDuplicate;
    button.textContent = hasIcon ? "Change icon" : "Upload icon";
    button.title = category ? `Upload an icon for ${category}` : "Enter a category name first";
    button.setAttribute("aria-label", category ? `Upload icon for ${category}` : "Enter a category name before uploading an icon");
    shared.hidden = !isDuplicate;
    shared.textContent = hasIcon
      ? "Uses the same category icon"
      : "Upload the icon once in the first matching category field";
  });
}

function addMenuProductField(product) {
  const row = document.createElement("div");
  row.className = "menu-product-row";
  row.dataset.productId = product && product.id ? product.id : createId();

  const details = document.createElement("div");
  details.className = "menu-product-inputs";
  row.dataset.imageUrl = product && product.imageUrl ? product.imageUrl : "";
  row.dataset.imagePath = product && product.imagePath ? product.imagePath : "";
  const name = document.createElement("input");
  name.className = "product-name";
  name.type = "text";
  name.placeholder = "Product name";
  name.setAttribute("aria-label", "Product name");
  name.required = true;
  name.value = product ? product.name : "";
  const nameFields = document.createElement("div");
  nameFields.className = "product-field-pair";
  nameFields.appendChild(name);
  const nameArabic = document.createElement("input");
  nameArabic.className = "product-name-ar";
  nameArabic.type = "text";
  nameArabic.lang = "ar";
  nameArabic.dir = "rtl";
  nameArabic.placeholder = "Product name in Arabic (optional)";
  nameArabic.setAttribute("aria-label", "Product name in Arabic");
  nameArabic.value = product ? product.nameAr || "" : "";
  nameFields.appendChild(nameArabic);

  const description = document.createElement("input");
  description.className = "product-description";
  description.type = "text";
  description.placeholder = "Description (optional)";
  description.setAttribute("aria-label", "Product description");
  description.value = product ? product.description || "" : "";
  const descriptionFields = document.createElement("div");
  descriptionFields.className = "product-field-pair";
  descriptionFields.appendChild(description);
  const descriptionArabic = document.createElement("input");
  descriptionArabic.className = "product-description-ar";
  descriptionArabic.type = "text";
  descriptionArabic.lang = "ar";
  descriptionArabic.dir = "rtl";
  descriptionArabic.placeholder = "Description in Arabic (optional)";
  descriptionArabic.setAttribute("aria-label", "Product description in Arabic");
  descriptionArabic.value = product ? product.descriptionAr || "" : "";
  descriptionFields.appendChild(descriptionArabic);

  const category = document.createElement("input");
  category.className = "product-category";
  category.type = "text";
  category.placeholder = "Category (e.g. Starters)";
  category.setAttribute("aria-label", "Product category");
  category.value = product ? product.category || "" : "";
  const categoryControl = document.createElement("div");
  categoryControl.className = "product-category-control";
  const categoryIconButton = document.createElement("button");
  categoryIconButton.className = "product-category-icon-button";
  categoryIconButton.type = "button";
  const sharedCategoryIcon = document.createElement("small");
  sharedCategoryIcon.className = "product-category-icon-shared";
  sharedCategoryIcon.hidden = true;
  const categoryIconInput = document.createElement("input");
  categoryIconInput.className = "product-category-icon-input";
  categoryIconInput.type = "file";
  categoryIconInput.accept = "image/jpeg,image/png,image/webp";
  categoryIconInput.setAttribute("aria-label", "Upload category icon");
  categoryIconButton.addEventListener("click", () => categoryIconInput.click());
  categoryIconInput.addEventListener("change", () => {
    const selectedFile = categoryIconInput.files && categoryIconInput.files[0];
    if (!selectedFile) return;
    const categoryName = category.value.trim();
    if (!categoryName) {
      showToast("Enter a category name before uploading an icon");
      categoryIconInput.value = "";
      return;
    }
    categoryIconFiles.set(categoryName, selectedFile);
    removedCategoryIcons.delete(categoryName);
    categoryIconInput.value = "";
    refreshCategoryIconUploadButtons();
    renderCategoryIconFields();
  });
  categoryControl.append(category, categoryIconButton, sharedCategoryIcon, categoryIconInput);
  category.addEventListener("input", refreshCategoryIconUploadButtons);
  category.addEventListener("change", renderCategoryIconFields);

  const price = document.createElement("input");
  price.className = "product-price";
  price.type = "number";
  price.min = "0";
  price.step = "0.01";
  price.placeholder = "Price in DH";
  price.setAttribute("aria-label", "Price in DH");
  price.required = true;
  price.value = product ? product.price : "";

  const photo = document.createElement("div");
  photo.className = "product-photo-control";
  const photoLabel = document.createElement("span");
  photoLabel.className = "product-photo-label";
  photoLabel.textContent = "Photo";
  const preview = document.createElement("img");
  preview.className = "product-photo-preview";
  preview.alt = product ? `Photo of ${product.name}` : "Product photo preview";
  preview.hidden = !row.dataset.imageUrl;
  if (row.dataset.imageUrl) preview.src = row.dataset.imageUrl;

  const imageInput = document.createElement("input");
  imageInput.className = "product-image";
  imageInput.type = "file";
  imageInput.accept = "image/jpeg,image/png,image/webp";
  imageInput.setAttribute("aria-label", "Upload a product photo");
  imageInput.addEventListener("change", () => {
    const file = imageInput.files && imageInput.files[0];
    if (!file) return;
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
    preview.dataset.objectUrl = URL.createObjectURL(file);
    preview.src = preview.dataset.objectUrl;
    preview.hidden = false;
  });
  photo.append(photoLabel, preview, imageInput);

  const remove = document.createElement("button");
  remove.className = "icon-button danger-button remove-product";
  remove.type = "button";
  remove.setAttribute("aria-label", "Remove product");
  remove.textContent = "×";
  remove.addEventListener("click", () => {
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
    row.remove();
    renderCategoryIconFields();
  });

  details.append(nameFields, descriptionFields, categoryControl, price);
  details.append(photo);
  row.append(details, remove);
  document.getElementById("menuProductFields").appendChild(row);
  refreshCategoryIconUploadButtons();
}

document.getElementById("menuForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const rows = [...document.querySelectorAll("#menuProductFields .menu-product-row")];
  if (!rows.length) {
    showToast("Add at least one product to the menu");
    return;
  }
  const whatsappInput = document.getElementById("menuWhatsApp").value;
  if (!isValidInternationalWhatsAppPhone(whatsappInput)) {
    showToast("Enter a valid WhatsApp number with country code, e.g. +212 6 00 00 00 00");
    return;
  }
  const id = document.getElementById("menuRecordId").value || createId();
  const existing = state.menus.find((menu) => menu.id === id);
  const selectedDesignInput = document.querySelector('input[name="menuDesign"]:checked');
  const design = MENU_DESIGNS.find((item) => item.id === (selectedDesignInput && selectedDesignInput.value)) || MENU_DESIGNS[0];
  const savedCategoryIcons = existing && existing.categoryIcons && typeof existing.categoryIcons === "object"
    ? existing.categoryIcons
    : {};
  const categoryIcons = {};
  const categories = [...new Set(rows.map((row) => row.querySelector(".product-category").value.trim()).filter(Boolean))];
  const categoryTranslations = {};
  categories.forEach((category) => {
    const imageUrl = typeof savedCategoryIcons[category] === "string" ? savedCategoryIcons[category] : "";
    const imageFile = categoryIconFiles.get(category) || null;
    const remove = removedCategoryIcons.has(category);
    if (imageUrl || imageFile || remove) categoryIcons[category] = { imageUrl, imageFile, remove };
    const translation = (categoryArabicTranslations.get(category) || "").trim();
    if (translation) categoryTranslations[category] = translation;
  });
  const menu = {
    id,
    name: document.getElementById("menuName").value.trim(),
    nameAr: document.getElementById("menuNameAr").value.trim(),
    whatsapp: normalizeWhatsAppPhone(document.getElementById("menuWhatsApp").value),
    logoUrl: existing && existing.logoUrl ? existing.logoUrl : "",
    logoFile: menuLogoInput.files && menuLogoInput.files[0] || null,
    removeLogo: menuLogoInput.dataset.removeLogo === "true",
    bannerUrl: existing && existing.bannerUrl ? existing.bannerUrl : "",
    storeType: document.getElementById("menuBusinessType").value,
    designId: design.id,
    theme: design.familyId,
    categoryIcons,
    categoryTranslations,
    products: rows.map((row) => ({
      id: row.dataset.productId || createId(),
      name: row.querySelector(".product-name").value.trim(),
      nameAr: row.querySelector(".product-name-ar").value.trim(),
      description: row.querySelector(".product-description").value.trim(),
      descriptionAr: row.querySelector(".product-description-ar").value.trim(),
      category: row.querySelector(".product-category").value.trim(),
      price: Number(row.querySelector(".product-price").value),
      imageUrl: row.dataset.imageUrl || "",
      imagePath: row.dataset.imagePath || "",
      imageFile: row.querySelector(".product-image").files[0] || null
    })),
    qrId: existing ? existing.qrId : ""
  };
  const saveButton = document.getElementById("saveMenuButton");
  if (saveButton.disabled) return;
  saveButton.disabled = true;
  try {
    await saveMenu(menu);
    menuModal.close();
    const message = existing
      ? "Menu updated"
      : qrCodeLibraryReady()
        ? "Menu created with its QR code"
        : "Menu saved, but QR previews are unavailable. Check your connection and reload.";
    showToast(message);
  } catch (error) {
    showToast(`Could not save menu: ${error.message}`);
  } finally {
    saveButton.disabled = false;
  }
});

document.getElementById("menusList").addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit-menu]");
  const remove = event.target.closest("[data-delete-menu]");
  const download = event.target.closest("[data-download-menu-qr]");
  const republish = event.target.closest("[data-republish-menu]");
  if (edit) openMenuModal(state.menus[Number(edit.dataset.editMenu)]);
  else if (remove) deleteRecord("menus", state.menus[Number(remove.dataset.deleteMenu)].id);
  else if (republish) republishMenu(state.menus[Number(republish.dataset.republishMenu)]);
  else if (download) {
    const menu = state.menus[Number(download.dataset.downloadMenu)];
    const record = state.qrs.find((qr) => qr.id === menu.qrId);
    if (record) downloadQrRecord(record);
  }
});

async function republishMenu(menu) {
  if (!menu) return;
  if (!demoMode && (!db || !currentUser)) {
    showToast("Sign in before repairing this public menu");
    return;
  }
  const categoryIcons = {};
  Object.entries(menu.categoryIcons || {}).forEach(([category, icon]) => {
    const imageUrl = typeof icon === "string" ? icon : icon && icon.imageUrl;
    if (imageUrl) categoryIcons[category] = { imageUrl, imageFile: null, remove: false };
  });
  const menuToSave = {
    ...menu,
    nameAr: menu.nameAr || "",
    categoryTranslations: menu.categoryTranslations && typeof menu.categoryTranslations === "object"
      ? menu.categoryTranslations
      : {},
    logoUrl: menu.logoUrl || "",
    bannerUrl: menu.bannerUrl || "",
    categoryIcons,
    products: (Array.isArray(menu.products) ? menu.products : []).map((product) => ({
      ...product,
      imageFile: null
    })),
    logoFile: null,
    removeLogo: false
  };
  try {
    await saveMenu(menuToSave);
    showToast("Public menu and QR link repaired");
  } catch (error) {
    showToast(`Could not repair public menu: ${error.message}`);
  }
}

async function saveMenu(menu) {
  const existing = state.menus.find((item) => item.id === menu.id);
  if (menu.logoFile) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(menu.logoFile.type)) {
      throw new Error("Choose a JPG, PNG, or WebP logo");
    }
    if (menu.logoFile.size > 10 * 1024 * 1024) throw new Error("Choose a logo smaller than 10 MB");
    menu.logoUrl = await compressImageAsDataUrl(menu.logoFile);
  } else if (menu.removeLogo) {
    menu.logoUrl = "";
  }
  delete menu.logoFile;
  delete menu.removeLogo;

  const savedCategoryIcons = {};
  for (const [category, icon] of Object.entries(menu.categoryIcons || {})) {
    if (icon.imageFile) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(icon.imageFile.type)) {
        throw new Error(`Choose a JPG, PNG, or WebP icon for ${category}`);
      }
      if (icon.imageFile.size > 10 * 1024 * 1024) {
        throw new Error(`Choose a category icon smaller than 10 MB`);
      }
      savedCategoryIcons[category] = await compressImageAsDataUrl(
        icon.imageFile,
        MAX_CATEGORY_ICON_DATA_URL_LENGTH,
        512
      );
    } else if (!icon.remove && icon.imageUrl) {
      savedCategoryIcons[category] = icon.imageUrl;
    }
  }
  menu.categoryIcons = savedCategoryIcons;

  menu.products = await Promise.all(menu.products.map(async (product) => {
    const { imageFile, ...savedProduct } = product;
    if (!imageFile) return savedProduct;
    if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
      throw new Error("Choose a JPG, PNG, or WebP image");
    }
    if (imageFile.size > 10 * 1024 * 1024) throw new Error("Choose a photo smaller than 10 MB");
    return { ...savedProduct, imageUrl: await compressImageAsDataUrl(imageFile), imagePath: "" };
  }));
  const existingQr = state.qrs.find((qr) => qr.id === menu.qrId);
  const qrId = menu.qrId || createId();
  const existingQrUrl = existingQr && existingQr.url;
  menu.qrId = qrId;
  const qrData = {
    id: qrId,
    name: `${menu.name} menu`,
    menuId: menu.id,
    configured: true,
    url: existingQrUrl && !isLocalAppUrl(existingQrUrl) ? existingQrUrl : menuDestinationUrl(menu.id),
    createdAt: existingQr && existingQr.createdAt ? existingQr.createdAt : new Date().toISOString()
  };

  if (demoMode) {
    menu.createdAt = existing ? existing.createdAt : new Date().toISOString();
    menu.updatedAt = new Date().toISOString();
    const menuIndex = state.menus.findIndex((item) => item.id === menu.id);
    if (menuIndex === -1) state.menus.unshift(menu);
    else state.menus[menuIndex] = { ...state.menus[menuIndex], ...menu };

    const qrIndex = state.qrs.findIndex((item) => item.id === qrId);
    if (qrIndex === -1) state.qrs.unshift(qrData);
    else state.qrs[qrIndex] = { ...state.qrs[qrIndex], ...qrData };
    saveDemoData();
  } else if (db && currentUser) {
    const timestamp = firebase.firestore.FieldValue.serverTimestamp();
    const menuPayload = {
      name: menu.name,
      nameAr: menu.nameAr,
      whatsapp: menu.whatsapp,
      logoUrl: menu.logoUrl,
      bannerUrl: menu.bannerUrl,
      categoryIcons: menu.categoryIcons,
      categoryTranslations: menu.categoryTranslations,
      storeType: menu.storeType,
      designId: menu.designId,
      theme: menu.theme,
      products: menu.products,
      qrId,
      ownerUid: currentUser.uid,
      createdAt: existing ? existing.createdAt : timestamp,
      updatedAt: timestamp
    };
    const serializedMenu = JSON.stringify(menuPayload);
    if (new Blob([serializedMenu]).size > MAX_MENU_DOCUMENT_JSON_BYTES) {
      throw new Error("This menu is too large for the free Firestore document limit. Reduce the number of products or photos.");
    }
    const qrPayload = {
      name: qrData.name,
      menuId: menu.id,
      configured: true,
      url: qrData.url,
      ownerUid: currentUser.uid,
      createdAt: state.qrs.find((qr) => qr.id === qrId)?.createdAt || timestamp,
      updatedAt: timestamp
    };
    const userRef = db.collection("users").doc(currentUser.uid);
    const batch = db.batch();
    batch.set(userRef.collection("menus").doc(menu.id), menuPayload, { merge: true });
    batch.set(db.collection("publicMenus").doc(menu.id), menuPayload, { merge: true });
    batch.set(userRef.collection("qrs").doc(qrId), qrPayload, { merge: true });
    batch.set(db.collection("qrCodes").doc(qrId), qrPayload, { merge: true });
    await batch.commit();
    await loadCloudData();
  }
  renderAll();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(new Error("Could not read the selected photo")));
    reader.readAsDataURL(file);
  });
}

async function compressImageAsDataUrl(
  file,
  maxDataUrlLength = MAX_PRODUCT_IMAGE_DATA_URL_LENGTH,
  maxImageDimension = 1280
) {
  const image = await new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const element = new Image();
    element.addEventListener("load", () => {
      URL.revokeObjectURL(objectUrl);
      resolve(element);
    }, { once: true });
    element.addEventListener("error", () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not open the selected photo"));
    }, { once: true });
    element.src = objectUrl;
  });

  let maxDimension = maxImageDimension;
  let quality = 0.76;
  for (let attempt = 0; attempt < 7; attempt += 1) {
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo compression is not supported by this browser");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob) {
      const dataUrl = await readFileAsDataUrl(blob);
      if (dataUrl.length <= maxDataUrlLength) return dataUrl;
    }
    maxDimension = Math.round(maxDimension * 0.82);
    quality = Math.max(0.42, quality - 0.05);
  }
  throw new Error("This photo could not be compressed enough. Choose a smaller or simpler photo.");
}

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function menuDestinationUrl(menuId) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("menu", menuId);
  return url.toString();
}

function isLocalAppUrl(value) {
  try {
    const hostname = new URL(value).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return true;
  }
}

function normalizeWhatsAppPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  return digits;
}

function isValidInternationalWhatsAppPhone(value) {
  const formatted = String(value || "").trim().replace(/[\s().-]/g, "");
  if (formatted.startsWith("+")) return /^\+[1-9]\d{7,14}$/.test(formatted);
  if (formatted.startsWith("00")) return /^00[1-9]\d{7,14}$/.test(formatted);
  return false;
}

const publicCart = new Map();
let activePublicMenu = null;

document.getElementById("publicMenuLanguage").addEventListener("change", (event) => {
  const language = event.target.value;
  if (!Object.prototype.hasOwnProperty.call(PUBLIC_MENU_COPY, language)) return;
  localStorage.setItem(publicMenuLanguageStorageKey, language);
  publicMenuLanguage = language;
  const screen = document.getElementById("publicMenuScreen");
  screen.lang = publicMenuLanguage;
  screen.dir = publicMenuLanguage === "ar" ? "rtl" : "ltr";
  if (activePublicMenu) {
    renderPublicMenu(activePublicMenu, true);
    return;
  }
  const copy = getPublicMenuCopy();
  document.getElementById("publicMenuLanguageLabel").textContent = copy.language;
  document.getElementById("publicMenuLanguage").setAttribute("aria-label", copy.language);
  document.getElementById("publicMenuName").textContent = copy.unavailable;
  document.getElementById("publicMenuProducts").innerHTML =
    `<div class="empty-state">${escapeHtml(copy.unavailable)}</div>`;
  renderPublicCart([]);
});

async function handlePublicMenu(menuId) {
  let menu = null;
  if (demoMode) {
    menu = state.menus.find((item) => item.id === menuId) || null;
  } else if (db) {
    const snapshot = await db.collection("publicMenus").doc(menuId).get();
    if (snapshot.exists) menu = { id: snapshot.id, ...snapshot.data() };
  }

  authScreen.classList.add("hidden");
  appScreen.classList.add("hidden");
  document.body.classList.add("public-menu-active");
  document.getElementById("publicMenuScreen").classList.remove("hidden");
  if (!menu) {
    activePublicMenu = null;
    const copy = getPublicMenuCopy();
    document.getElementById("publicMenuName").textContent = copy.unavailable;
    document.getElementById("publicMenuProducts").innerHTML =
      `<div class="empty-state">${escapeHtml(copy.unavailable)}</div>`;
    publicCart.clear();
    renderPublicCart([]);
    return;
  }
  renderPublicMenu(menu);
}

function renderPublicMenu(menu, preserveCart) {
  activePublicMenu = menu;
  if (!preserveCart) publicCart.clear();
  const screen = document.getElementById("publicMenuScreen");
  const selectedCategoryIndex = preserveCart
    ? screen.querySelector("#publicMenuCategoryNav .menu-category-chip.is-active")?.dataset.categoryTarget
    : undefined;
  const copy = getPublicMenuCopy();
  screen.lang = publicMenuLanguage;
  screen.dir = publicMenuLanguage === "ar" ? "rtl" : "ltr";
  document.getElementById("publicMenuLanguage").value = publicMenuLanguage;
  document.getElementById("publicMenuLanguageLabel").textContent = copy.language;
  document.getElementById("publicMenuLanguage").setAttribute("aria-label", copy.language);
  const design = MENU_DESIGNS.find((item) => item.id === menu.designId) || MENU_DESIGNS[0];
  document.body.classList.toggle("public-menu-dark", design.familyId === "noir-red");
  [...screen.classList].filter((className) =>
    className.startsWith("design-") || className.startsWith("store-")
  ).forEach((className) => screen.classList.remove(className));
  screen.classList.add(`design-${design.familyId}`);
  screen.style.setProperty("--menu-bg", design.bg);
  screen.style.setProperty("--menu-surface", design.surface);
  screen.style.setProperty("--menu-surface-alt", design.surfaceAlt);
  screen.style.setProperty("--menu-text", design.text);
  screen.style.setProperty("--menu-muted", design.muted);
  screen.style.setProperty("--menu-line", design.line);
  screen.style.setProperty("--menu-accent", design.accent);
  screen.style.setProperty("--menu-accent-ink", design.accentInk);
  screen.style.setProperty("--menu-radius", design.radius);
  screen.style.setProperty("--menu-shadow", design.shadow);
  const menuName = getLocalizedMenuName(menu);
  document.getElementById("publicMenuName").textContent = menuName;
  const bannerContainer = document.getElementById("publicMenuBanner");
  const menuNameHeading = document.getElementById("publicMenuName");
  menuNameHeading.classList.add("visually-hidden");
  bannerContainer.replaceChildren();
  if (menu.bannerUrl) {
    const bannerImage = document.createElement("img");
    bannerImage.src = menu.bannerUrl;
    bannerImage.alt = copy.bannerAlt(menuName);
    bannerImage.fetchPriority = "high";
    bannerContainer.appendChild(bannerImage);
    bannerContainer.hidden = false;
  } else {
    bannerContainer.hidden = true;
  }
  const logoContainer = document.getElementById("publicMenuLogo");
  logoContainer.replaceChildren();
  if (menu.logoUrl) {
    const logo = document.createElement("img");
    logo.src = menu.logoUrl;
    logo.alt = copy.logoAlt(menuName);
    logoContainer.appendChild(logo);
    logoContainer.hidden = false;
  } else {
    logoContainer.hidden = true;
  }

  const products = Array.isArray(menu.products) ? menu.products : [];
  const productContainer = document.getElementById("publicMenuProducts");
  const categoryNav = document.getElementById("publicMenuCategoryNav");
  categoryNav.replaceChildren();
  categoryNav.hidden = true;
  if (!products.length) {
    productContainer.innerHTML = `<div class="empty-state">${escapeHtml(copy.emptyMenu)}</div>`;
  } else {
    const categories = new Map();
    products.forEach((product, index) => {
      const category = String(product.category || "").trim() || copy.defaultCategory;
      if (!categories.has(category)) categories.set(category, []);
      categories.get(category).push({ product, index });
    });
    const categoryIcons = menu.categoryIcons && typeof menu.categoryIcons === "object"
      ? menu.categoryIcons
      : {};
    const getCategoryIcon = (category) =>
      typeof categoryIcons[category] === "string" ? categoryIcons[category] : "";
    categoryNav.setAttribute("aria-label", copy.categories);
    categoryNav.innerHTML = `
      <button
        class="menu-category-chip menu-category-chip-all is-active"
        type="button"
        data-category-target="all"
        aria-controls="publicMenuProducts"
        aria-current="location"
        aria-pressed="true"
      ><span>${escapeHtml(copy.allCategories)}</span></button>
    ` + [...categories.keys()].map((category, categoryIndex) => {
      const iconUrl = getCategoryIcon(category);
      const categoryName = getLocalizedCategoryName(category, menu);
      const iconMarkup = iconUrl
        ? `<img class="menu-category-chip-icon" src="${escapeHtml(iconUrl)}" alt="">`
        : "";
      return `
        <button
          class="menu-category-chip"
          type="button"
          data-category-target="${categoryIndex}"
          aria-controls="public-menu-category-${categoryIndex}"
          aria-pressed="false"
        >${iconMarkup}<span>${escapeHtml(categoryName)}</span></button>
      `;
    }).join("");
    categoryNav.hidden = false;
    productContainer.innerHTML = [...categories.entries()].map(([category, items], categoryIndex) => {
      const iconUrl = getCategoryIcon(category);
      const categoryName = getLocalizedCategoryName(category, menu);
      const iconMarkup = iconUrl
        ? `<img class="menu-category-icon" src="${escapeHtml(iconUrl)}" alt="">`
        : "";
      return `
        <section class="menu-category" id="public-menu-category-${categoryIndex}">
          <header class="menu-category-heading">
            <span>${String(categoryIndex + 1).padStart(2, "0")}</span>
            ${iconMarkup}
            <h2>${escapeHtml(categoryName)}</h2>
          </header>
          <div class="menu-category-grid">
            ${items.map(({ product, index }) => {
              const productName = getLocalizedProductName(product);
              const productDescription = getLocalizedProductDescription(product);
              const visual = product.imageUrl
                ? `<img class="menu-product-image" src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(productName)}" loading="lazy">`
                : `<span class="menu-product-placeholder">${escapeHtml(productName.charAt(0).toUpperCase())}</span>`;
              return `
                <article class="menu-product-card">
                  <div class="menu-product-media">${visual}</div>
                  <div class="menu-product-info">
                    <h3>${escapeHtml(productName)}</h3>
                    <p>${escapeHtml(productDescription)}</p>
                    <div class="menu-product-actions">
                      <strong>${formatCurrency(product.price)}</strong>
                      <button class="menu-add-button" type="button" data-public-add="${index}" aria-label="${escapeHtml(copy.addToOrder(productName))}"><span aria-hidden="true">＋</span></button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }).join("");
  }
  if (selectedCategoryIndex !== undefined) {
    categoryNav.querySelector(`[data-category-target="${selectedCategoryIndex}"]`)?.click();
  }
  renderPublicCart(products);
}

function renderPublicCart(products) {
  const container = document.getElementById("publicCartItems");
  const copy = getPublicMenuCopy();
  const entries = [...publicCart.entries()].filter(([index, quantity]) => products[index] && quantity > 0);
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [index, quantity]) => sum + Number(products[index].price || 0) * quantity, 0);
  const mobileCartJump = document.getElementById("mobileCartJump");
  mobileCartJump.hidden = count === 0;
  document.getElementById("mobileCartJumpLabel").textContent = copy.viewCart;
  document.getElementById("mobileCartJumpCount").textContent = `${count} ${count === 1 ? copy.item : copy.items}`;
  document.getElementById("mobileCartJumpTotal").textContent = formatCurrency(total);
  mobileCartJump.setAttribute("aria-label", `${copy.viewCart}: ${count} ${count === 1 ? copy.item : copy.items}, ${formatCurrency(total)}`);
  document.getElementById("publicCartTitle").textContent = copy.cartTitle;
  document.getElementById("publicCartSubtitle").textContent = copy.cartSubtitle;
  document.getElementById("publicCartCount").textContent = `${count} ${count === 1 ? copy.item : copy.items}`;
  document.getElementById("publicCartTotalLabel").textContent = copy.total;
  document.getElementById("publicCartTotal").textContent = formatCurrency(total);
  document.getElementById("publicCartNote").textContent = copy.whatsappNote;
  const orderLink = document.getElementById("sendWhatsAppOrder");
  const phone = activePublicMenu ? normalizeWhatsAppPhone(activePublicMenu.whatsapp) : "";
  if (count && phone.length >= 8 && phone.length <= 15) {
    const lines = entries.map(([index, quantity]) =>
      `- ${getLocalizedProductName(products[index])} x${quantity}: ${formatCurrency(Number(products[index].price) * quantity)}`
    );
    const message = [
      copy.orderIntro(getLocalizedMenuName(activePublicMenu)),
      ...lines,
      `${copy.totalLabel}: ${formatCurrency(total)}`
    ].join("\n");
    orderLink.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    orderLink.setAttribute("aria-disabled", "false");
    orderLink.textContent = copy.orderViaWhatsApp;
  } else {
    orderLink.href = "#";
    orderLink.setAttribute("aria-disabled", "true");
    orderLink.textContent = phone ? copy.addProducts : copy.whatsappNotConfigured;
  }

  if (!entries.length) {
    container.innerHTML = `<p class="cart-empty">${escapeHtml(copy.emptyCart)}</p>`;
    return;
  }
  container.innerHTML = entries.map(([index, quantity]) => `
    <div class="cart-line">
      <div><strong>${escapeHtml(getLocalizedProductName(products[index]))}</strong><small>${formatCurrency(Number(products[index].price) * quantity)}</small></div>
      <div class="quantity-control">
        <button type="button" aria-label="${escapeHtml(copy.removeOne)}" data-cart-change="${index}" data-delta="-1">−</button>
        <span>${quantity}</span>
        <button type="button" aria-label="${escapeHtml(copy.addOne)}" data-cart-change="${index}" data-delta="1">＋</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("publicMenuProducts").addEventListener("click", (event) => {
  const button = event.target.closest("[data-public-add]");
  if (!button || !activePublicMenu) return;
  const index = Number(button.dataset.publicAdd);
  publicCart.set(index, (publicCart.get(index) || 0) + 1);
  renderPublicCart(activePublicMenu.products || []);
});

document.getElementById("publicMenuCategoryNav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category-target]");
  if (!button) return;
  const isAllCategories = button.dataset.categoryTarget === "all";
  const target = isAllCategories
    ? null
    : document.getElementById(`public-menu-category-${button.dataset.categoryTarget}`);
  if (!isAllCategories && !target) return;
  document.querySelectorAll("#publicMenuCategoryNav .menu-category-chip").forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-pressed", String(active));
    if (active) chip.setAttribute("aria-current", "location");
    else chip.removeAttribute("aria-current");
  });
  const categories = document.querySelectorAll("#publicMenuProducts > .menu-category");
  categories.forEach((category) => {
    category.hidden = !isAllCategories && category !== target;
  });
  const scrollTarget = isAllCategories ? categories[0] : target;
  scrollTarget.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
});

document.getElementById("publicCartItems").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-change]");
  if (!button || !activePublicMenu) return;
  const index = Number(button.dataset.cartChange);
  const quantity = (publicCart.get(index) || 0) + Number(button.dataset.delta);
  if (quantity > 0) publicCart.set(index, quantity);
  else publicCart.delete(index);
  renderPublicCart(activePublicMenu.products || []);
});

document.getElementById("mobileCartJump").addEventListener("click", () => {
  document.querySelector("#publicMenuScreen .public-cart").scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
});

document.getElementById("sendWhatsAppOrder").addEventListener("click", (event) => {
  if (event.currentTarget.getAttribute("aria-disabled") === "true") event.preventDefault();
});

function recordActions(collection, id) {
  const safeId = escapeHtml(id);
  return `<div class="record-actions"><button class="text-button" type="button" data-edit="${collection}" data-id="${safeId}">Edit</button><button class="text-button danger-button" type="button" data-delete="${collection}" data-id="${safeId}">Delete</button></div>`;
}

const clientModal = document.getElementById("clientModal");
const saleModal = document.getElementById("saleModal");
document.getElementById("addClientButton").addEventListener("click", () => openClientModal());
document.getElementById("addSaleButton").addEventListener("click", () => openSaleModal());

function openClientModal(client) {
  const form = document.getElementById("clientForm");
  form.reset();
  document.getElementById("clientRecordId").value = client ? client.id : "";
  document.getElementById("clientModalTitle").textContent = client ? "Edit client" : "Add a new client";
  if (client) {
    document.getElementById("clientName").value = client.name;
    document.getElementById("clientEmail").value = client.email;
    document.getElementById("clientCompany").value = client.company || "";
  }
  clientModal.showModal();
}

function openSaleModal(sale) {
  const form = document.getElementById("saleForm");
  form.reset();
  document.getElementById("saleRecordId").value = sale ? sale.id : "";
  document.getElementById("saleModalTitle").textContent = sale ? "Edit sale" : "Record a sale";
  if (sale) {
    document.getElementById("saleClient").value = sale.client;
    document.getElementById("saleAmount").value = sale.amount;
    document.getElementById("saleDescription").value = sale.description || "";
  }
  saleModal.showModal();
}

document.querySelectorAll(".close-modal").forEach((button) => {
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close());
});

["clientsTable", "salesTable"].forEach((containerId) => {
  document.getElementById(containerId).addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");
    if (editButton) {
      const collection = editButton.dataset.edit;
      const record = state[collection].find((item) => item.id === editButton.dataset.id);
      if (record && collection === "clients") openClientModal(record);
      if (record && collection === "sales") openSaleModal(record);
    } else if (deleteButton) {
      deleteRecord(deleteButton.dataset.delete, deleteButton.dataset.id);
    }
  });
});

document.getElementById("clientForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("clientRecordId").value;
  const client = {
    name: document.getElementById("clientName").value.trim(),
    email: document.getElementById("clientEmail").value.trim(),
    company: document.getElementById("clientCompany").value.trim()
  };
  try {
    if (id) {
      await updateRecord("clients", id, client);
    } else {
      await addRecord("clients", { ...client, createdAt: new Date().toISOString() });
    }
    event.currentTarget.reset();
    clientModal.close();
    showToast(id ? "Client updated" : "Client added");
  } catch (error) {
    showToast(`Could not save client: ${error.message}`);
  }
});

document.getElementById("saleForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("saleRecordId").value;
  const sale = {
    client: document.getElementById("saleClient").value.trim(),
    amount: Number(document.getElementById("saleAmount").value),
    description: document.getElementById("saleDescription").value.trim()
  };
  try {
    if (id) {
      await updateRecord("sales", id, sale);
    } else {
      await addRecord("sales", { ...sale, createdAt: new Date().toISOString() });
    }
    event.currentTarget.reset();
    saleModal.close();
    showToast(id ? "Sale updated" : "Sale recorded");
  } catch (error) {
    showToast(`Could not save sale: ${error.message}`);
  }
});

document.getElementById("setupForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const qrId = document.getElementById("setupQrId").value;
  const destinationValue = document.getElementById("setupUrl").value.trim();
  let destination;
  try {
    destination = new URL(normalizeDestination(destinationValue)).toString();
  } catch {
    showToast("Enter a valid destination link");
    return;
  }

  const submitButton = event.currentTarget.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    if (demoMode) {
      const record = state.qrs.find((item) => item.id === qrId);
      if (!record) throw new Error("QR code not found.");
      record.configured = true;
      record.url = destination;
      saveDemoData();
    } else if (db && currentUser) {
      const update = {
        configured: true,
        url: destination,
        configuredAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      const batch = db.batch();
      batch.update(db.collection("users").doc(currentUser.uid).collection("qrs").doc(qrId), update);
      batch.update(db.collection("qrCodes").doc(qrId), update);
      await batch.commit();
      await loadCloudData();
    } else {
      throw new Error("Sign in before configuring this QR code.");
    }
  } catch (error) {
    showToast(`Could not configure QR code: ${error.message}`);
    return;
  } finally {
    submitButton.disabled = false;
  }

  document.getElementById("setupModal").close();
  renderAll();
  showToast("QR code activated");

  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete("qr");
  window.history.replaceState({}, "", cleanUrl);
  window.location.replace(destination);
});

async function addRecord(collectionName, record) {
  if (demoMode) {
    record.id = String(Date.now());
    state[collectionName].unshift(record);
    saveDemoData();
  } else if (db && currentUser) {
    const payload = { ...record, createdAt: firebase.firestore.FieldValue.serverTimestamp() };
    await db.collection("users").doc(currentUser.uid).collection(collectionName).add(payload);
    await loadCloudData();
  }
  renderAll();
}

async function updateRecord(collectionName, id, fields) {
  if (collectionName === "qrs") {
    const record = state.qrs.find((item) => item.id === id);
    if (!record) throw new Error("QR code not found.");
    const updated = { ...fields };
    if (updated.url) {
      updated.url = normalizeDestination(updated.url);
      updated.configured = true;
    }

    if (demoMode) {
      Object.assign(record, updated);
      saveDemoData();
    } else if (db && currentUser) {
      const payload = {
        ...updated,
        ownerUid: currentUser.uid,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      const batch = db.batch();
      batch.set(db.collection("users").doc(currentUser.uid).collection("qrs").doc(id), payload, { merge: true });
      batch.set(db.collection("qrCodes").doc(id), payload, { merge: true });
      await batch.commit();
      await loadCloudData();
    }
  } else if (demoMode) {
    const record = state[collectionName].find((item) => item.id === id);
    if (!record) throw new Error("Record not found.");
    Object.assign(record, fields);
    saveDemoData();
  } else if (db && currentUser) {
    await db.collection("users").doc(currentUser.uid).collection(collectionName).doc(id).update(fields);
    await loadCloudData();
  }
  renderAll();
}

async function deleteRecord(collectionName, id) {
  const record = state[collectionName].find((item) => item.id === id);
  const name = record && (record.name || record.client || record.company);
  if (!window.confirm(`Delete "${name || "this record"}"? This cannot be undone.`)) return;

  try {
    if (demoMode) {
      if (collectionName === "menus") {
        state.menus = state.menus.filter((item) => item.id !== id);
        state.qrs = state.qrs.filter((item) => item.id !== record.qrId && item.menuId !== id);
      } else {
        state[collectionName] = state[collectionName].filter((item) => item.id !== id);
        if (collectionName === "qrs" && record.menuId) {
          const menu = state.menus.find((item) => item.id === record.menuId);
          if (menu) menu.qrId = "";
        }
      }
      saveDemoData();
    } else if (db && currentUser) {
      if (collectionName === "menus") {
        const batch = db.batch();
        batch.delete(db.collection("users").doc(currentUser.uid).collection("menus").doc(id));
        batch.delete(db.collection("publicMenus").doc(id));
        const qrIds = new Set(state.qrs.filter((qr) => qr.menuId === id).map((qr) => qr.id));
        if (record.qrId) qrIds.add(record.qrId);
        qrIds.forEach((qrId) => {
          batch.delete(db.collection("users").doc(currentUser.uid).collection("qrs").doc(qrId));
          batch.delete(db.collection("qrCodes").doc(qrId));
        });
        await batch.commit();
      } else if (collectionName === "qrs") {
        const batch = db.batch();
        batch.delete(db.collection("users").doc(currentUser.uid).collection("qrs").doc(id));
        batch.delete(db.collection("qrCodes").doc(id));
        if (record.menuId) {
          batch.set(db.collection("users").doc(currentUser.uid).collection("menus").doc(record.menuId), { qrId: "" }, { merge: true });
          batch.set(db.collection("publicMenus").doc(record.menuId), { qrId: "" }, { merge: true });
        }
        await batch.commit();
      } else {
        await db.collection("users").doc(currentUser.uid).collection(collectionName).doc(id).delete();
      }
      await loadCloudData();
    }
    renderAll();
    showToast("Record deleted");
  } catch (error) {
    showToast(`Could not delete record: ${error.message}`);
  }
}

document.getElementById("generateQr").addEventListener("click", async () => {
  const name = document.getElementById("qrName").value.trim();
  if (!name) {
    showToast("Enter a name for the QR code");
    return;
  }

  const record = { id: createId(), name, configured: false, url: "", createdAt: new Date().toISOString() };
  const button = document.getElementById("generateQr");
  button.disabled = true;
  try {
    if (demoMode) {
      state.qrs.unshift(record);
      saveDemoData();
    } else if (db && currentUser) {
      const qrData = {
        name,
        configured: false,
        url: "",
        ownerUid: currentUser.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      const batch = db.batch();
      batch.set(db.collection("users").doc(currentUser.uid).collection("qrs").doc(record.id), qrData);
      batch.set(db.collection("qrCodes").doc(record.id), qrData);
      await batch.commit();
      await loadCloudData();
    } else {
      throw new Error("Sign in before creating a QR code.");
    }

    const qrRendered = renderQrOutput(record);
    renderAll();
    showToast(qrRendered
      ? "QR code ready for printing"
      : "QR saved, but its preview could not be rendered. Check your connection and reload.");
  } catch (error) {
    showToast(`Could not create QR code: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});

function qrLandingUrl(record) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("qr", record.id);
  return url.toString();
}

async function handlePublicQrScan() {
  const qrId = new URL(window.location.href).searchParams.get("qr");
  if (!qrId) return;

  let record = null;
  try {
    if (demoMode) {
      record = state.qrs.find((item) => item.id === qrId);
    } else if (db) {
      const snapshot = await db.collection("qrCodes").doc(qrId).get();
      if (snapshot.exists) record = snapshot.data();
    }
  } catch (error) {
    showToast(`Could not load QR code: ${error.message}`);
    return;
  }

  if (!record) {
    showToast("This QR code was not found");
    return;
  }
  if (!record.configured || !record.url) {
    showToast("Sign in to configure this QR code");
    return;
  }
  window.location.replace(normalizeDestination(record.url));
}

function handleQrScan() {
  const qrId = new URL(window.location.href).searchParams.get("qr");
  if (!qrId || !currentUser) return;

  const record = state.qrs.find((item) => item.id === qrId);
  if (!record) {
    showToast("This QR code was not found");
    return;
  }
  if (record.configured && record.url) {
    window.location.replace(normalizeDestination(record.url));
    return;
  }

  document.getElementById("setupQrId").value = record.id;
  document.getElementById("setupUrl").value = "";
  document.getElementById("setupModal").showModal();
}

function normalizeDestination(url) {
  if (!/^https?:\/\//i.test(url)) return `https://${url}`;
  return url;
}

function renderQrOutput(record) {
  const output = document.getElementById("qrOutput");
  output.replaceChildren();
  const rendered = renderQrCode(output, record, 220);
  const caption = document.createElement("p");
  caption.textContent = record.name;
  output.appendChild(caption);
  return rendered;
}

function renderDashboardQr() {
  const container = document.getElementById("dashboardQr");
  if (!state.qrs.length) {
    container.innerHTML = '<div class="empty-qr">▦</div><p>No QR codes yet</p>';
    return;
  }
  container.innerHTML = "";
  renderQrCode(container, state.qrs[0], 150);
  const name = document.createElement("p");
  name.textContent = state.qrs[0].name;
  container.appendChild(name);
}

function renderQrHistory() {
  const container = document.getElementById("qrHistory");
  if (!state.qrs.length) {
    container.innerHTML = '<div class="empty-state">No QR codes saved yet.</div>';
    return;
  }
  container.innerHTML = state.qrs.map((record, index) => `
    <article class="qr-history-item" data-qr-index="${index}">
      <div id="historyQr${index}"></div>
      <div><strong>${escapeHtml(record.name)}</strong><small>${record.configured ? escapeHtml(record.url) : "Waiting for first scan"}</small></div>
      <div class="qr-actions">
        <button class="icon-button" type="button" aria-label="Download QR code" data-download="${index}">↓</button>
        <button class="icon-button" type="button" aria-label="Edit QR code" data-edit-qr="${index}">✎</button>
        <button class="icon-button danger-button" type="button" aria-label="Delete QR code" data-delete-qr="${index}">×</button>
      </div>
    </article>`).join("");

  state.qrs.forEach((record, index) => {
    renderQrCode(document.getElementById(`historyQr${index}`), record, 84);
  });
}

document.getElementById("qrEditForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("qrRecordId").value;
  const name = document.getElementById("editQrName").value.trim();
  const url = document.getElementById("editQrUrl").value.trim();
  try {
    await updateRecord("qrs", id, url ? { name, url } : { name });
    document.getElementById("qrEditModal").close();
    showToast("QR code updated");
  } catch (error) {
    showToast(`Could not save QR code: ${error.message}`);
  }
});

document.getElementById("qrHistory").addEventListener("click", (event) => {
  const button = event.target.closest("[data-download]");
  const editButton = event.target.closest("[data-edit-qr]");
  const deleteButton = event.target.closest("[data-delete-qr]");
  if (editButton) {
    const record = state.qrs[Number(editButton.dataset.editQr)];
    document.getElementById("qrRecordId").value = record.id;
    document.getElementById("editQrName").value = record.name;
    document.getElementById("editQrUrl").value = record.url || "";
    document.getElementById("qrEditModal").showModal();
    return;
  }
  if (deleteButton) {
    const record = state.qrs[Number(deleteButton.dataset.deleteQr)];
    deleteRecord("qrs", record.id);
    return;
  }
  if (!button) return;
  const record = state.qrs[Number(button.dataset.download)];
  downloadQrRecord(record);
});

function downloadQrRecord(record) {
  if (!qrCodeLibraryReady()) {
    showToast("QR generation is unavailable. Check your connection and reload.");
    return;
  }
  const target = document.createElement("div");
  renderQrCode(target, record, 500);
  setTimeout(() => {
    const source = target.querySelector("canvas") || target.querySelector("img");
    if (!source) return;
    const link = document.createElement("a");
    link.download = `${record.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-qr.png`;
    if (source.tagName === "CANVAS") {
      link.href = source.toDataURL("image/png");
    } else {
      link.href = source.src;
    }
    link.click();
  }, 100);
}

function qrCodeLibraryReady() {
  return typeof QRCode === "function" && Boolean(QRCode.CorrectLevel);
}

function renderQrCode(container, record, size) {
  if (!qrCodeLibraryReady()) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "QR preview unavailable. Check your connection and reload.";
    container.replaceChildren(message);
    return false;
  }
  new QRCode(container, {
    text: qrLandingUrl(record),
    width: size,
    height: size,
    correctLevel: QRCode.CorrectLevel.H
  });
  return true;
}

document.getElementById("globalSearch").addEventListener("input", (event) => {
  const query = event.target.value.toLowerCase().trim();
  if (!query) {
    renderClients();
    renderSales();
    return;
  }
  const clients = state.clients.filter((client) => `${client.name} ${client.email} ${client.company || ""}`.toLowerCase().includes(query));
  const original = state.clients;
  state.clients = clients;
  renderClients();
  state.clients = original;

  const sales = state.sales.filter((sale) => `${sale.client} ${sale.description || ""}`.toLowerCase().includes(query));
  const originalSales = state.sales;
  state.sales = sales;
  renderSales();
  state.sales = originalSales;
});

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

initializeFirebase();
