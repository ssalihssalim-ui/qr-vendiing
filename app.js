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

const state = {
  clients: [],
  sales: [],
  qrs: []
};

function firebaseConfigured() {
  return window.firebaseConfig && window.firebaseConfig.apiKey && window.firebaseConfig.projectId;
}

function initializeFirebase() {
  if (!firebaseConfigured()) {
    demoMode = true;
    loadDemoData();
    handlePublicQrScan();
    return;
  }

  firebase.initializeApp(window.firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged(async (user) => {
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
  const [clientsSnap, salesSnap, qrSnap] = await Promise.all([
    userRef.collection("clients").orderBy("createdAt", "desc").get(),
    userRef.collection("sales").orderBy("createdAt", "desc").get(),
    userRef.collection("qrs").orderBy("createdAt", "desc").get()
  ]);
  state.clients = clientsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  state.sales = salesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  state.qrs = qrSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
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
}

function renderMetrics() {
  document.getElementById("clientCount").textContent = state.clients.length;
  document.getElementById("qrCount").textContent = state.qrs.length;
  const total = state.sales.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
  document.getElementById("salesTotal").textContent = formatCurrency(total);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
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
      state[collectionName] = state[collectionName].filter((item) => item.id !== id);
      saveDemoData();
    } else if (db && currentUser) {
      if (collectionName === "qrs") {
        const batch = db.batch();
        batch.delete(db.collection("users").doc(currentUser.uid).collection("qrs").doc(id));
        batch.delete(db.collection("qrCodes").doc(id));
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
});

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
