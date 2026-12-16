// Pagination state
let current_page = 1;
const item_per_page = 50;
let number_of_devices = 0;

const host = "/";

let electronic = JSON.parse(sessionStorage.getItem("current_electronic_devices") || "[]");
if (!Array.isArray(electronic)) {
  electronic = [];
}

/**
 * Normalize an electronic device record from the backend payload:
 * - { non_medical_consumable_id, batch_id, supplier, supplier_id, electronic_devices: [...] }
 * - { batch_id / non_medical_consumable_id, supplier, supplier_id, electronic_device: { ... } }
 * - flat { electronic_device_id, non_medical_consumable_id / batch_id, ... }
 */
function normalizeElectronic(item, targetDeviceId = null) {
  if (!item) {
    return {
      electronic_device_id: "",
      batch_id: "",
      supplier_id: "",
      supplier: "",
      electronic_device_name: "",
      model: "",
      serial_number: "",
      assigned_department: "",
      condition: "",
    };
  }

  let nested = item.electronic_device || null;
  if (!nested && Array.isArray(item.electronic_devices)) {
    if (targetDeviceId !== null && targetDeviceId !== undefined) {
      nested =
        item.electronic_devices.find(
          (entry) => String(entry?.electronic_device_id) === String(targetDeviceId)
        ) ||
        item.electronic_devices[0] ||
        null;
    } else {
      nested = item.electronic_devices[0] || null;
    }
  }
  nested = nested || {};

  const batchObj = item.batch || {};
  const supplierObj =
    item.supplier && typeof item.supplier === "object"
      ? item.supplier
      : batchObj.supplier && typeof batchObj.supplier === "object"
        ? batchObj.supplier
        : null;

  let supplierName = "";
  if (typeof item.supplier === "string") {
    supplierName = item.supplier;
  } else if (supplierObj) {
    supplierName = supplierObj.business_name || "";
  }

  return {
    electronic_device_id: nested.electronic_device_id ?? item.electronic_device_id ?? "",
    batch_id:
      item.batch_id ??
      item.non_medical_consumable_id ??
      nested.non_medical_consumable_id ??
      batchObj.batch_id ??
      nested.batch_id ??
      "",
    supplier_id: item.supplier_id ?? batchObj.supplier_id ?? supplierObj?.supplier_id ?? "",
    supplier: supplierName,
    electronic_device_name: nested.electronic_device_name ?? item.electronic_device_name ?? "",
    model: nested.model ?? item.model ?? "",
    serial_number: nested.serial_number ?? item.serial_number ?? "",
    assigned_department: nested.assigned_department ?? item.assigned_department ?? "",
    condition: nested.condition ?? item.condition ?? "",
  };
}

/**
 * Flatten backend responses where each NonMedicalConsumable item contains an `electronic_devices` list.
 */
function flattenElectronic(rawData) {
  const items = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
  const rows = [];

  for (const entry of items) {
    if (!entry) continue;

    if (Array.isArray(entry.electronic_devices)) {
      for (const dev of entry.electronic_devices) {
        rows.push(
          normalizeElectronic({
            ...entry,
            electronic_device: dev,
          })
        );
      }
    } else {
      rows.push(normalizeElectronic(entry));
    }
  }

  return rows;
}

/**
 * Populate a supplier <select> element from GET /suppliers/.
 */
async function loadSuppliersSelect(selectElement) {
  if (!selectElement) return;

  try {
    const response = await fetch(`${host}suppliers/?page=1&limit=${Number.MAX_SAFE_INTEGER}`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return;

    const items = await response.json();
    if (!Array.isArray(items)) return;

    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      const name = item?.business_name;
      if (!name) return;

      fragment.append(new Option(name, item.supplier_id));
    });

    selectElement.append(fragment);
  } catch (error) {
    console.error("Failed to load Suppliers:", error);
  }
}

// Get total electronic device count for pagination
async function get_electronic_devices_count() {
  try {
    const response = await fetch(`${host}electronic_devices/count`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return 0;

    const data = await response.json();
    return Number(data?.count) || 0;
  } catch (error) {
    console.error("Failed to load electronic device count:", error);
    return 0;
  }
}

// Get paginated electronic devices from the database
async function get_electronic_devices(page, limit) {
  try {
    const response = await fetch(`${host}electronic_devices/?page=${page}&limit=${limit}`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return [];

    const data = await response.json();
    return Array.isArray(data) ? data : data ? [data] : [];
  } catch (error) {
    console.error("Failed to load electronic devices:", error);
    return [];
  }
}

// Fetch a single electronic device record by ID
async function get_electronic_device_by_id(id) {
  try {
    const response = await fetch(`${host}electronic_devices/${id}`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Failed to load electronic device details:", error);
    return null;
  }
}

// Render the electronic devices table and page buttons
async function renderElectronic() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const rawList = await get_electronic_devices(current_page, item_per_page);
  electronic = rawList;
  sessionStorage.setItem("current_electronic_devices", JSON.stringify(rawList));

  const rows = flattenElectronic(rawList);
  let rowsHtml = "";

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];

    rowsHtml += `
      <tr>
        <td>${item.electronic_device_id}</td>
        <td>${item.batch_id}</td>
        <td>${item.electronic_device_name}</td>
        <td>${item.model}</td>
        <td>${item.assigned_department}</td>
        <td>${item.condition}</td>
        <td><a href="electronic-details.html?id=${encodeURIComponent(item.electronic_device_id)}">DETAILS</a></td>
      </tr>
    `;
  }

  table.tBodies[0].insertAdjacentHTML("beforeend", rowsHtml);

  number_of_devices = await get_electronic_devices_count();
  const pages = document.getElementById("pages");
  if (!pages) return;

  const total_pages = Math.ceil(number_of_devices / item_per_page);
  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
      <button id="electronic_page_id_${i}" class="${i === current_page ? "active" : ""}" ${i === current_page ? "disabled" : ""} onclick="change_page(${i})">${i}</button>
    `;
  }
}

function change_page(page) {
  current_page = page;
  renderElectronic();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.querySelector("h1").textContent = "ELECTRONIC DEVICE NOT FOUND";
    return;
  }

  const raw = await get_electronic_device_by_id(id);
  if (!raw) {
    document.querySelector("h1").textContent = "ELECTRONIC DEVICE NOT FOUND";
    return;
  }

  sessionStorage.setItem("current_electronic_device", JSON.stringify(raw));
  const e = normalizeElectronic(raw, id);

  document.getElementById("batch_id").textContent = e.batch_id;
  document.getElementById("supplier_name").textContent = e.supplier;
  document.getElementById("electronic_device_id").textContent = e.electronic_device_id;
  document.getElementById("electronic_device_name").textContent = e.electronic_device_name;
  document.getElementById("model").textContent = e.model;
  document.getElementById("serial_number").textContent = e.serial_number;
  document.getElementById("assigned_department").textContent = e.assigned_department;
  document.getElementById("condition").textContent = e.condition;
}

const FIELDS = [
  "electronic_device_name",
  "model",
  "serial_number",
  "assigned_department",
  "condition",
];

const SHARED_FIELDS = [
  "electronic_device_name",
  "model",
  "assigned_department",
  "condition",
];

let drafts = [];
let currentPage = 0;

function getNextElectronicId(page) {
  const rows = flattenElectronic(electronic);
  let highest = 0;
  for (let i = 0; i < rows.length; i++) {
    const val = Number(rows[i].electronic_device_id);
    if (!Number.isNaN(val)) {
      highest = Math.max(highest, val);
    }
  }
  return String(highest + 1 + page);
}

function emptyDraft() {
  const draft = {};
  FIELDS.forEach(function (key) {
    draft[key] = "";
  });
  return draft;
}

function isComplete(draft) {
  return FIELDS.every(function (key) {
    return draft[key].trim() !== "";
  });
}

function getCreateSupplierSelect() {
  return (
    document.getElementById("electronic_create_supplier_select") ||
    document.getElementById("supplier_id")
  );
}

function updateSubmitState() {
  const submit = document.querySelector(".furn-submit");
  const error = document.querySelector(".create-error");
  const select = getCreateSupplierSelect();
  const hasSupplier = !select || select.value.trim() !== "";

  let missing = 0;
  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      missing++;
    }
  }

  submit.disabled = drafts.length === 0 || missing > 0 || !hasSupplier;

  if (!hasSupplier) {
    error.textContent = "Please select a supplier.";
  } else if (missing > 0) {
    error.textContent = missing + " of " + drafts.length + " devices still need information.";
  } else {
    error.textContent = "";
  }
}

function readPage() {
  if (drafts.length === 0) {
    return;
  }
  const draft = {};
  FIELDS.forEach(function (key) {
    draft[key] = document.getElementById(key).value;
  });
  drafts[currentPage] = draft;
}

function copyToAll() {
  const source = drafts[currentPage];
  for (let i = 0; i < drafts.length; i++) {
    SHARED_FIELDS.forEach(function (key) {
      drafts[i][key] = source[key];
    });
  }
}

function buildDrafts() {
  readPage();

  const qty = Number(document.getElementById("quantity").value);
  const count = Number.isInteger(qty) && qty > 0 ? qty : 0;

  while (drafts.length < count) {
    drafts.push(emptyDraft());
  }
  drafts.length = count;

  if (currentPage >= count) {
    currentPage = Math.max(count - 1, 0);
  }

  if (count > 0 && document.getElementById("share_all").checked) {
    copyToAll();
  }

  showPage();
}

function getElectronicIdInput() {
  return (
    document.getElementById("current_electronic_id") ||
    document.getElementById("electronic_device_id")
  );
}

function showPage() {
  const hasPages = drafts.length > 0;

  FIELDS.forEach(function (key) {
    const input = document.getElementById(key);
    input.disabled = !hasPages;
    input.value = hasPages ? drafts[currentPage][key] : "";
  });

  const idInput = getElectronicIdInput();
  if (idInput) {
    idInput.value = hasPages ? getNextElectronicId(currentPage) : "";
  }

  renderPages();
}

function renderPages() {
  const pages = document.querySelector(".furn-pages");
  updateSubmitState();

  if (drafts.length === 0) {
    pages.innerHTML = "<p>Enter a quantity to create pages.</p>";
    return;
  }

  let html = "";
  for (let i = 0; i < drafts.length; i++) {
    let css = "";
    if (!isComplete(drafts[i])) {
      css += "incomplete-page ";
    }
    if (i === currentPage) {
      css += "current-page";
    }
    html += `<button class="${css}" onclick="goToPage(${i})">${i + 1}</button>`;
  }
  pages.innerHTML = html;
}

function goToPage(index) {
  readPage();
  currentPage = index;
  showPage();
}

function onFieldInput() {
  readPage();
  if (document.getElementById("share_all").checked) {
    copyToAll();
  }
  renderPages();
}

function toggleShare() {
  if (document.getElementById("share_all").checked && drafts.length > 0) {
    readPage();
    copyToAll();
  }
  renderPages();
}

// Payload to be sent to POST /electronic_devices/ (NonMedicalConsumableCreate[])
function buildNewElectronic() {
  const select = getCreateSupplierSelect();
  const supplierId = select && select.value ? Number(select.value) : null;

  return drafts.map(function (draft) {
    return {
      supplier_id: supplierId,
      electronic_device: {
        electronic_device_name: draft.electronic_device_name.trim(),
        model: draft.model.trim(),
        serial_number: draft.serial_number.trim(),
        assigned_department: draft.assigned_department.trim(),
        condition: draft.condition.trim(),
      },
    };
  });
}

// Validate drafts and submit to electronic_create.js
async function submitElectronic() {
  readPage();

  const select = getCreateSupplierSelect();
  if (select && !select.value) {
    updateSubmitState();
    return;
  }

  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      currentPage = i;
      showPage();
      return;
    }
  }

  const deviceData = buildNewElectronic();
  await create_electronic_device(deviceData);
}

async function startCreate() {
  if (electronic.length === 0) {
    const loaded = await get_electronic_devices(1, item_per_page);
    if (loaded.length > 0) {
      electronic = loaded;
      sessionStorage.setItem("current_electronic_devices", JSON.stringify(loaded));
    }
  }

  document.getElementById("quantity").value = 1;
  buildDrafts();
}

function goBack() {
  window.location.href = "electronic.html";
}

function createElectronic() {
  window.open("electronic-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "electronic-edit.html?id=" + encodeURIComponent(id);
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "electronic-details.html?id=" + encodeURIComponent(id);
}

function openSuppliers() {
  window.open("../../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../../brand/brands.html", "_self");
}

function openMedicalConsumables() {
  window.open("../../medc/medical-consumables.html", "_self");
}

function openNonMedicalConsumables() {
  window.open("../nonmedical-consumables.html", "_self");
}

function openUserManagement() {
  window.open("../../user/user.html", "_self");
}

function openHistory() {
  window.open("../../history/history.html", "_self");
}

function populateUserProfile() {
  const firstName = sessionStorage.getItem("user_first_name") ?? "";
  const userRole = sessionStorage.getItem("user_role") ?? "";

  for (const el of document.getElementsByClassName("account-name")) {
    el.textContent = firstName;
  }

  for (const el of document.getElementsByClassName("role-info")) {
    el.textContent = userRole;
  }
}

function init() {
  populateUserProfile();

  if (document.querySelector(".furn-pages")) {
    startCreate();
    return;
  }
  if (document.querySelector("table")) {
    renderElectronic();
  }
  if (document.querySelector("p.detail#electronic_device_id")) {
    showDetails();
  }
}

window.onload = init;
