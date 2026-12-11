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
const MAX_MENU_IMAGE_DATA_URL_LENGTH = 350 * 1024;
const MAX_MENU_DOCUMENT_JSON_BYTES = 650 * 1024;
const MENU_DESIGNS = [
  {
    id: "wood-orange",
    familyId: "wood-orange",
    name: "Wood & orange",
    bg: "#15120f",
    surface: "#211b16",
    surfaceAlt: "#30271f",
    text: "#fff8ef",
    muted: "#cbbcae",
    line: "#49392c",
    radius: "16px",
    shadow: "0 20px 55px rgba(0,0,0,.35)",
    accent: "#ff7900",
    accentInk: "#ffffff"
  },
  {
    id: "noir-red",
    familyId: "noir-red",
    name: "Noir & rouge",
    bg: "#09090c",
    surface: "#111115",
    surfaceAlt: "#1c1b20",
    text: "#f8f5f2",
    muted: "#b2aaab",
    line: "#383038",
    radius: "8px",
    shadow: "0 20px 55px rgba(0,0,0,.42)",
    accent: "#bd1027",
    accentInk: "#ffffff"
  }
];
const BUSINESS_TYPES = {
  snack: {
    label: "Snack / Fast food",
    artSymbol: "✦",
    eyebrow: "FAST FOOD",
    intro: "Build your order from our freshly prepared favourites."
  },
  restaurant: {
    label: "Restaurant",
    artSymbol: "✣",
    eyebrow: "RESTAURANT",
    intro: "Explore our menu, prepared with care and quality ingredients."
  },
  bar: {
    label: "Bar / Café",
    artSymbol: "✧",
    eyebrow: "BAR & CAFÉ",
    intro: "Discover drinks and favourites for every moment."
  },
  office: {
    label: "Office / Services",
    artSymbol: "▦",
    eyebrow: "SERVICES",
    intro: "Explore our services and contact us to place a request."
  },
  pharmacy: {
    label: "Pharmacy",
    artSymbol: "＋",
    eyebrow: "PHARMACY",
    intro: "Browse our available products and contact our pharmacy with questions."
  },
  eyewear: {
    label: "Eyewear / Sunglasses",
    artSymbol: "◉",
    eyebrow: "EYEWEAR",
    intro: "Discover our eyewear collection and find your next favourite pair."
  }
};
const PUBLIC_MENU_COPY = {
  fr: {
    language: "Langue",
    viewMenu: "Voir le menu",
    heroCaption: "SÉLECTION DU CHEF",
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
    unavailable: "Ce menu n’est pas disponible.",
    addToOrder: (name) => `Ajouter ${name} à la commande`,
    removeOne: "Retirer un article",
    addOne: "Ajouter un article",
    orderIntro: (name) => `Bonjour, je souhaite commander depuis le menu ${name} :`,
    totalLabel: "Total",
    logoAlt: (name) => `Logo de ${name}`,
    defaultCategory: "Menu",
    businessTypes: {
      snack: { eyebrow: "SNACK", intro: "Découvrez nos spécialités fraîchement préparées." },
      restaurant: { eyebrow: "RESTAURANT", intro: "Découvrez notre carte et nos plats préparés avec soin." },
      bar: { eyebrow: "BAR & CAFÉ", intro: "Découvrez nos boissons et nos favoris pour chaque moment." },
      office: { eyebrow: "BUREAU & SERVICES", intro: "Découvrez nos services et contactez-nous pour votre demande." },
      pharmacy: { eyebrow: "PHARMACIE", intro: "Consultez nos produits et contactez notre pharmacie pour toute question." },
      eyewear: { eyebrow: "LUNETTERIE", intro: "Découvrez notre collection de lunettes." }
    }
  },
  en: {
    language: "Language",
    viewMenu: "View the menu",
    heroCaption: "CHEF'S SELECTION",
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
    unavailable: "This menu is unavailable.",
    addToOrder: (name) => `Add ${name} to your order`,
    removeOne: "Remove one item",
    addOne: "Add one item",
    orderIntro: (name) => `Hello, I would like to order from the menu ${name}:`,
    totalLabel: "Total",
    logoAlt: (name) => `${name} logo`,
    defaultCategory: "Menu",
    businessTypes: {
      snack: { eyebrow: "FAST FOOD", intro: "Discover our freshly prepared favourites." },
      restaurant: { eyebrow: "RESTAURANT", intro: "Explore our menu and carefully prepared dishes." },
      bar: { eyebrow: "BAR & CAFÉ", intro: "Discover drinks and favourites for every moment." },
      office: { eyebrow: "OFFICE & SERVICES", intro: "Explore our services and contact us with your request." },
      pharmacy: { eyebrow: "PHARMACY", intro: "Browse our products and contact us with any questions." },
      eyewear: { eyebrow: "EYEWEAR", intro: "Discover our collection of eyewear." }
    }
  },
  ar: {
    language: "اللغة",
    viewMenu: "عرض القائمة",
    heroCaption: "اختيار الشيف",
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
    unavailable: "القائمة غير متاحة.",
    addToOrder: (name) => `أضف ${name} إلى الطلب`,
    removeOne: "إزالة عنصر واحد",
    addOne: "إضافة عنصر واحد",
    orderIntro: (name) => `مرحباً، أود الطلب من قائمة ${name}:`,
    totalLabel: "المجموع",
    logoAlt: (name) => `شعار ${name}`,
    defaultCategory: "القائمة",
    businessTypes: {
      snack: { eyebrow: "وجبات سريعة", intro: "اكتشف أشهى وجباتنا المحضّرة طازجة." },
      restaurant: { eyebrow: "مطعم", intro: "تصفّح قائمتنا وأطباقنا المحضّرة بعناية." },
      bar: { eyebrow: "مقهى وبار", intro: "اكتشف مشروباتنا وأطباقنا المفضلة لكل الأوقات." },
      office: { eyebrow: "مكتب وخدمات", intro: "تعرّف على خدماتنا وتواصل معنا لطلبك." },
      pharmacy: { eyebrow: "صيدلية", intro: "تصفّح منتجاتنا وتواصل معنا لأي استفسار." },
      eyewear: { eyebrow: "نظارات", intro: "اكتشف مجموعة النظارات لدينا." }
    }
  }
};
let publicMenuLanguage = "fr";

function getPublicMenuCopy() {
  return PUBLIC_MENU_COPY[publicMenuLanguage] || PUBLIC_MENU_COPY.fr;
}

const state = {
  clients: [],
  sales: [],
  qrs: [],
  menus: []
};

function firebaseConfigured() {
  return window.firebaseConfig && window.firebaseConfig.apiKey && window.firebaseConfig.projectId;
}

function initializeFirebase() {
  const menuId = new URL(window.location.href).searchParams.get("menu");
  if (!firebaseConfigured()) {
    demoMode = true;
    loadDemoData();
    if (menuId) handlePublicMenu(menuId);
    else handlePublicQrScan();
    return;
  }

  firebase.initializeApp(window.firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged(async (user) => {
    if (menuId) {
      await handlePublicMenu(menuId);
      return;
    }
    if (user) {
      currentUser = user;
      await loadCloudData();
      showApp();
    } else {
      currentUser = null;
      showAuth();
      handlePublicQrScan();
    }
  });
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
  authScreen.classList.remove("hidden");
  appScreen.classList.add("hidden");
  authForm.reset();
  authError.textContent = "";
}

function showApp() {
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  const name = currentUser.displayName || currentUser.email || "Alex Morgan";
  document.getElementById("profileName").textContent = name;
  document.getElementById("welcomeName").textContent = name.split(" ")[0];
  document.getElementById("profileAvatar").textContent = initials(name);
  renderAll();
  handleQrScan();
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
      new QRCode(document.getElementById(`menuQr${index}`), {
        text: qrLandingUrl(record), width: 100, height: 100, correctLevel: QRCode.CorrectLevel.H
      });
    }
  });
}

const menuModal = document.getElementById("menuModal");
const menuLogoInput = document.getElementById("menuLogoInput");
const menuLogoPreview = document.getElementById("menuLogoPreview");
const removeMenuLogoButton = document.getElementById("removeMenuLogo");
document.getElementById("addMenuButton").addEventListener("click", () => openMenuModal());
document.getElementById("addProductButton").addEventListener("click", () => addMenuProductField());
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

  if (menu) {
    document.getElementById("menuName").value = menu.name;
    document.getElementById("menuWhatsApp").value = menu.whatsapp || "";
    (menu.products || []).forEach((product) => addMenuProductField(product));
  } else {
    addMenuProductField();
  }
  menuModal.showModal();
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

  const description = document.createElement("input");
  description.className = "product-description";
  description.type = "text";
  description.placeholder = "Description (optional)";
  description.setAttribute("aria-label", "Product description");
  description.value = product ? product.description || "" : "";

  const category = document.createElement("input");
  category.className = "product-category";
  category.type = "text";
  category.placeholder = "Category (e.g. Starters)";
  category.setAttribute("aria-label", "Product category");
  category.value = product ? product.category || "" : "";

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
  });

  details.append(name, description, category, price);
  details.append(photo);
  row.append(details, remove);
  document.getElementById("menuProductFields").appendChild(row);
}

document.getElementById("menuForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const rows = [...document.querySelectorAll("#menuProductFields .menu-product-row")];
  if (!rows.length) {
    showToast("Add at least one product to the menu");
    return;
  }
  const id = document.getElementById("menuRecordId").value || createId();
  const existing = state.menus.find((menu) => menu.id === id);
  const selectedDesignInput = document.querySelector('input[name="menuDesign"]:checked');
  const design = MENU_DESIGNS.find((item) => item.id === (selectedDesignInput && selectedDesignInput.value)) || MENU_DESIGNS[0];
  const menu = {
    id,
    name: document.getElementById("menuName").value.trim(),
    whatsapp: normalizeWhatsAppPhone(document.getElementById("menuWhatsApp").value),
    logoUrl: existing && existing.logoUrl ? existing.logoUrl : "",
    logoFile: menuLogoInput.files && menuLogoInput.files[0] || null,
    removeLogo: menuLogoInput.dataset.removeLogo === "true",
    storeType: document.getElementById("menuBusinessType").value,
    designId: design.id,
    theme: design.familyId,
    products: rows.map((row) => ({
      id: row.dataset.productId || createId(),
      name: row.querySelector(".product-name").value.trim(),
      description: row.querySelector(".product-description").value.trim(),
      category: row.querySelector(".product-category").value.trim(),
      price: Number(row.querySelector(".product-price").value),
      imageUrl: row.dataset.imageUrl || "",
      imagePath: row.dataset.imagePath || "",
      imageFile: row.querySelector(".product-image").files[0] || null
    })),
    qrId: existing ? existing.qrId : ""
  };
  if (menu.whatsapp.length < 8 || menu.whatsapp.length > 15) {
    showToast("Enter a valid WhatsApp number with country code");
    return;
  }

  try {
    await saveMenu(menu);
    menuModal.close();
    showToast(existing ? "Menu updated" : "Menu created with its QR code");
  } catch (error) {
    showToast(`Could not save menu: ${error.message}`);
  }
});

document.getElementById("menusList").addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit-menu]");
  const remove = event.target.closest("[data-delete-menu]");
  const download = event.target.closest("[data-download-menu-qr]");
  if (edit) openMenuModal(state.menus[Number(edit.dataset.editMenu)]);
  else if (remove) deleteRecord("menus", state.menus[Number(remove.dataset.deleteMenu)].id);
  else if (download) {
    const menu = state.menus[Number(download.dataset.downloadMenu)];
    const record = state.qrs.find((qr) => qr.id === menu.qrId);
    if (record) downloadQrRecord(record);
  }
});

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

  menu.products = await Promise.all(menu.products.map(async (product) => {
    const { imageFile, ...savedProduct } = product;
    if (!imageFile) return savedProduct;
    if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
      throw new Error("Choose a JPG, PNG, or WebP image");
    }
    if (imageFile.size > 10 * 1024 * 1024) throw new Error("Choose a photo smaller than 10 MB");
    return { ...savedProduct, imageUrl: await compressImageAsDataUrl(imageFile), imagePath: "" };
  }));
  const imageDataUrlLength = menu.products.reduce((sum, product) =>
    sum + (isMenuImageDataUrl(product.imageUrl) ? product.imageUrl.length : 0), 0);
  const totalImageDataUrlLength = imageDataUrlLength + (isMenuImageDataUrl(menu.logoUrl) ? menu.logoUrl.length : 0);
  if (totalImageDataUrlLength > MAX_MENU_IMAGE_DATA_URL_LENGTH) {
    throw new Error("Compressed photos and logo are too large together. Remove a photo or choose fewer images (350 KB total per menu).");
  }

  let qrId = menu.qrId;
  if (!qrId || !state.qrs.some((qr) => qr.id === qrId)) qrId = createId();
  menu.qrId = qrId;
  const qrData = {
    id: qrId,
    name: `${menu.name} menu`,
    menuId: menu.id,
    configured: true,
    url: menuDestinationUrl(menu.id),
    createdAt: new Date().toISOString()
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
      whatsapp: menu.whatsapp,
      logoUrl: menu.logoUrl,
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

async function compressImageAsDataUrl(file) {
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

  let maxDimension = 1280;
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
      if (dataUrl.length <= MAX_PRODUCT_IMAGE_DATA_URL_LENGTH) return dataUrl;
    }
    maxDimension = Math.round(maxDimension * 0.82);
    quality = Math.max(0.42, quality - 0.05);
  }
  throw new Error("This photo could not be compressed enough. Choose a smaller or simpler photo.");
}

function isMenuImageDataUrl(dataUrl) {
  return typeof dataUrl === "string" && dataUrl.startsWith("data:image/");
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

function normalizeWhatsAppPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  return digits;
}

const publicCart = new Map();
let activePublicMenu = null;

document.getElementById("publicMenuLanguage").addEventListener("change", (event) => {
  const language = event.target.value;
  if (!Object.prototype.hasOwnProperty.call(PUBLIC_MENU_COPY, language)) return;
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
  document.getElementById("publicMenuHeroCaption").textContent = copy.heroCaption;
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
  const copy = getPublicMenuCopy();
  screen.lang = publicMenuLanguage;
  screen.dir = publicMenuLanguage === "ar" ? "rtl" : "ltr";
  document.getElementById("publicMenuLanguage").value = publicMenuLanguage;
  document.getElementById("publicMenuLanguageLabel").textContent = copy.language;
  document.getElementById("publicMenuLanguage").setAttribute("aria-label", copy.language);
  const businessTypeId = BUSINESS_TYPES[menu.storeType] ? menu.storeType : "restaurant";
  const businessType = BUSINESS_TYPES[businessTypeId];
  const businessCopy = copy.businessTypes[businessTypeId] || copy.businessTypes.restaurant;
  const design = MENU_DESIGNS.find((item) => item.id === menu.designId) || MENU_DESIGNS[0];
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
  document.getElementById("publicMenuHeroMark").textContent = businessType.artSymbol;
  document.getElementById("publicMenuEyebrow").textContent = businessCopy.eyebrow;
  document.getElementById("publicMenuName").textContent = menu.name;
  document.getElementById("publicMenuIntro").textContent = businessCopy.intro;
  document.getElementById("publicMenuViewLabel").textContent = copy.viewMenu;
  document.getElementById("publicMenuHeroCaption").textContent = copy.heroCaption;
  const logoContainer = document.getElementById("publicMenuLogo");
  logoContainer.replaceChildren();
  if (menu.logoUrl) {
    const logo = document.createElement("img");
    logo.src = menu.logoUrl;
    logo.alt = copy.logoAlt(menu.name);
    logoContainer.appendChild(logo);
    logoContainer.hidden = false;
  } else {
    logoContainer.hidden = true;
  }

  const products = Array.isArray(menu.products) ? menu.products : [];
  const heroArt = document.querySelector(".public-menu-hero-art");
  const heroImage = document.getElementById("publicMenuHeroImage");
  const featuredProduct = products.find((product) => product.imageUrl);
  if (featuredProduct) {
    heroImage.src = featuredProduct.imageUrl;
    heroImage.hidden = false;
    heroArt.classList.add("has-image");
    document.getElementById("publicMenuHeroMark").hidden = true;
  } else {
    heroImage.removeAttribute("src");
    heroImage.hidden = true;
    heroArt.classList.remove("has-image");
    document.getElementById("publicMenuHeroMark").hidden = false;
  }
  const productContainer = document.getElementById("publicMenuProducts");
  if (!products.length) {
    productContainer.innerHTML = `<div class="empty-state">${escapeHtml(copy.emptyMenu)}</div>`;
  } else {
    const categories = new Map();
    products.forEach((product, index) => {
      const category = String(product.category || "").trim() || copy.defaultCategory;
      if (!categories.has(category)) categories.set(category, []);
      categories.get(category).push({ product, index });
    });
    productContainer.innerHTML = [...categories.entries()].map(([category, items], categoryIndex) => `
      <section class="public-menu-category">
        <header class="public-menu-category-heading">
          <span>${String(categoryIndex + 1).padStart(2, "0")}</span>
          <h2>${escapeHtml(category)}</h2>
        </header>
        <div class="public-menu-category-items">
          ${items.map(({ product, index }) => {
            const productName = String(product.name || "Product");
            const visual = product.imageUrl
              ? `<img class="public-product-image" src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(productName)}" loading="lazy">`
              : `<span class="public-product-placeholder">${escapeHtml(productName.charAt(0).toUpperCase())}</span>`;
            return `
              <article class="public-product-row">
                <div class="public-product-visual">${visual}</div>
                <div class="public-product-info">
                  <h3>${escapeHtml(productName)}</h3>
                  <p>${escapeHtml(product.description || "")}</p>
                </div>
                <div class="public-product-order">
                  <strong>${formatCurrency(product.price)}</strong>
                  <button class="touch-button" type="button" data-public-add="${index}" aria-label="${escapeHtml(copy.addToOrder(productName))}">＋</button>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `).join("");
  }
  renderPublicCart(products);
}

function renderPublicCart(products) {
  const container = document.getElementById("publicCartItems");
  const copy = getPublicMenuCopy();
  const entries = [...publicCart.entries()].filter(([index, quantity]) => products[index] && quantity > 0);
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [index, quantity]) => sum + Number(products[index].price || 0) * quantity, 0);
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
      `- ${products[index].name} x${quantity}: ${formatCurrency(Number(products[index].price) * quantity)}`
    );
    const message = [
      copy.orderIntro(activePublicMenu.name),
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
      <div><strong>${escapeHtml(products[index].name)}</strong><small>${formatCurrency(Number(products[index].price) * quantity)}</small></div>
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

document.getElementById("publicCartItems").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-change]");
  if (!button || !activePublicMenu) return;
  const index = Number(button.dataset.cartChange);
  const quantity = (publicCart.get(index) || 0) + Number(button.dataset.delta);
  if (quantity > 0) publicCart.set(index, quantity);
  else publicCart.delete(index);
  renderPublicCart(activePublicMenu.products || []);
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
  const destination = normalizeDestination(document.getElementById("setupUrl").value.trim());

  if (demoMode) {
    const record = state.qrs.find((item) => item.id === qrId);
    if (!record) return;
    record.configured = true;
    record.url = destination;
    saveDemoData();
  } else if (db && currentUser) {
    const update = {
      configured: true,
      url: destination,
      configuredAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await Promise.all([
      db.collection("users").doc(currentUser.uid).collection("qrs").doc(qrId).update(update),
      db.collection("qrCodes").doc(qrId).update(update)
    ]);
    await loadCloudData();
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

  const record = { id: String(Date.now()), name, configured: false, url: "", createdAt: new Date().toISOString() };
  if (demoMode) {
    state.qrs.unshift(record);
    saveDemoData();
  } else if (db && currentUser) {
    const docRef = db.collection("users").doc(currentUser.uid).collection("qrs").doc(record.id);
    const qrData = {
      name,
      configured: false,
      url: "",
      ownerUid: currentUser.uid,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await Promise.all([
      docRef.set(qrData),
      db.collection("qrCodes").doc(record.id).set(qrData)
    ]);
    await loadCloudData();
  }

  renderQrOutput(record);
  renderAll();
  showToast("QR code ready for printing");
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
  if (demoMode) {
    record = state.qrs.find((item) => item.id === qrId);
  } else if (db) {
    const snapshot = await db.collection("qrCodes").doc(qrId).get();
    if (snapshot.exists) record = snapshot.data();
  }

  if (!record) {
    showToast("This QR code was not found");
    return;
  }
  if (record.configured && record.url) {
    window.location.replace(normalizeDestination(record.url));
  }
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
  output.innerHTML = "";
  new QRCode(output, { text: qrLandingUrl(record), width: 220, height: 220, colorDark: "#171a2b", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
  const caption = document.createElement("p");
  caption.textContent = record.name;
  output.appendChild(caption);
}

function renderDashboardQr() {
  const container = document.getElementById("dashboardQr");
  if (!state.qrs.length) {
    container.innerHTML = '<div class="empty-qr">▦</div><p>No QR codes yet</p>';
    return;
  }
  container.innerHTML = "";
  new QRCode(container, { text: qrLandingUrl(state.qrs[0]), width: 150, height: 150, colorDark: "#171a2b", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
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
    new QRCode(document.getElementById(`historyQr${index}`), { text: qrLandingUrl(record), width: 84, height: 84, correctLevel: QRCode.CorrectLevel.H });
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
  const target = document.createElement("div");
  new QRCode(target, { text: qrLandingUrl(record), width: 500, height: 500, correctLevel: QRCode.CorrectLevel.H });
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
