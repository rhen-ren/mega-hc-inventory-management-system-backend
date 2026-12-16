// Pagination state
let current_page = 1;
const item_per_page = 50;
let number_of_equipments = 0;

const host = "/";

let equipment = JSON.parse(sessionStorage.getItem("current_medical_equipments") || "[]");
if (!Array.isArray(equipment)) {
  equipment = [];
}

/**
 * Normalize a medical equipment record from the backend payload:
 * - { non_medical_consumable_id, batch_id, supplier, supplier_id, medical_equipments: [...] }
 * - { batch_id / non_medical_consumable_id, supplier, supplier_id, medical_equipment: { ... } }
 * - flat { medical_equipment_id, non_medical_consumable_id / batch_id, ... }
 */
function normalizeEquipment(item, targetEquipmentId = null) {
  if (!item) {
    return {
      medical_equipment_id: "",
      batch_id: "",
      supplier_id: "",
      supplier: "",
      medical_equipment_name: "",
      model: "",
      serial_number: "",
      condition: "",
    };
  }

  let nested = item.medical_equipment || null;
  if (!nested && Array.isArray(item.medical_equipments)) {
    if (targetEquipmentId !== null && targetEquipmentId !== undefined) {
      nested =
        item.medical_equipments.find(
          (entry) => String(entry?.medical_equipment_id) === String(targetEquipmentId)
        ) ||
        item.medical_equipments[0] ||
        null;
    } else {
      nested = item.medical_equipments[0] || null;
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
    medical_equipment_id: nested.medical_equipment_id ?? item.medical_equipment_id ?? "",
    batch_id:
      item.batch_id ??
      item.non_medical_consumable_id ??
      nested.non_medical_consumable_id ??
      batchObj.batch_id ??
      nested.batch_id ??
      "",
    supplier_id: item.supplier_id ?? batchObj.supplier_id ?? supplierObj?.supplier_id ?? "",
    supplier: supplierName,
    medical_equipment_name: nested.medical_equipment_name ?? item.medical_equipment_name ?? "",
    model: nested.model ?? item.model ?? "",
    serial_number: nested.serial_number ?? item.serial_number ?? "",
    condition: nested.condition ?? item.condition ?? "",
  };
}

/**
 * Flatten backend responses where each NonMedicalConsumable item contains a `medical_equipments` list.
 */
function flattenEquipment(rawData) {
  const items = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
  const rows = [];

  for (const entry of items) {
    if (!entry) continue;

    if (Array.isArray(entry.medical_equipments)) {
      for (const eq of entry.medical_equipments) {
        rows.push(
          normalizeEquipment({
            ...entry,
            medical_equipment: eq,
          })
        );
      }
    } else {
      rows.push(normalizeEquipment(entry));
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

// Get total medical equipment count for pagination
async function get_medical_equipments_count() {
  try {
    const response = await fetch(`${host}medical_equipments/count`, {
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
    console.error("Failed to load medical equipment count:", error);
    return 0;
  }
}

// Get paginated medical equipment from the database
async function get_medical_equipments(page, limit) {
  try {
    const response = await fetch(`${host}medical_equipments/?page=${page}&limit=${limit}`, {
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
    console.error("Failed to load medical equipment:", error);
    return [];
  }
}

// Fetch a single medical equipment record by ID
async function get_medical_equipment_by_id(id) {
  try {
    const response = await fetch(`${host}medical_equipments/${id}`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Failed to load medical equipment details:", error);
    return null;
  }
}

// Render the medical equipment table and page buttons
async function renderEquipment() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const rawList = await get_medical_equipments(current_page, item_per_page);
  equipment = rawList;
  sessionStorage.setItem("current_medical_equipments", JSON.stringify(rawList));

  const rows = flattenEquipment(rawList);
  let rowsHtml = "";

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];

    rowsHtml += `
      <tr>
        <td>${item.medical_equipment_id}</td>
        <td>${item.batch_id}</td>
        <td>${item.medical_equipment_name}</td>
        <td>${item.model}</td>
        <td>${item.condition}</td>
        <td><a href="equipment-details.html?id=${encodeURIComponent(item.medical_equipment_id)}">DETAILS</a></td>
      </tr>
    `;
  }

  table.tBodies[0].insertAdjacentHTML("beforeend", rowsHtml);

  number_of_equipments = await get_medical_equipments_count();
  const pages = document.getElementById("pages");
  if (!pages) return;

  const total_pages = Math.ceil(number_of_equipments / item_per_page);
  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
      <button id="equipment_page_id_${i}" class="${i === current_page ? "active" : ""}" ${i === current_page ? "disabled" : ""} onclick="change_page(${i})">${i}</button>
    `;
  }
}

function change_page(page) {
  current_page = page;
  renderEquipment();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.querySelector("h1").textContent = "EQUIPMENT NOT FOUND";
    return;
  }

  const raw = await get_medical_equipment_by_id(id);
  if (!raw) {
    document.querySelector("h1").textContent = "EQUIPMENT NOT FOUND";
    return;
  }

  sessionStorage.setItem("current_medical_equipment", JSON.stringify(raw));
  const e = normalizeEquipment(raw, id);

  document.getElementById("batch_id").textContent = e.batch_id;
  document.getElementById("supplier_name").textContent = e.supplier;
  document.getElementById("medical_equipment_id").textContent = e.medical_equipment_id;
  document.getElementById("medical_equipment_name").textContent = e.medical_equipment_name;
  document.getElementById("model").textContent = e.model;
  document.getElementById("serial_number").textContent = e.serial_number;
  document.getElementById("condition").textContent = e.condition;
}

const FIELDS = ["medical_equipment_name", "model", "serial_number", "condition"];
const SHARED_FIELDS = ["medical_equipment_name", "model", "condition"];

let drafts = [];
let currentPage = 0;

function getNextEquipmentId(page) {
  const rows = flattenEquipment(equipment);
  let highest = 0;
  for (let i = 0; i < rows.length; i++) {
    const val = Number(rows[i].medical_equipment_id);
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
    document.getElementById("equipment_create_supplier_select") ||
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
    error.textContent = missing + " of " + drafts.length + " equipment still need information.";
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

function getEquipmentIdInput() {
  return (
    document.getElementById("current_equipment_id") ||
    document.getElementById("medical_equipment_id")
  );
}

function showPage() {
  const hasPages = drafts.length > 0;

  FIELDS.forEach(function (key) {
    const input = document.getElementById(key);
    input.disabled = !hasPages;
    input.value = hasPages ? drafts[currentPage][key] : "";
  });

  const idInput = getEquipmentIdInput();
  if (idInput) {
    idInput.value = hasPages ? getNextEquipmentId(currentPage) : "";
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

// Payload to be sent to POST /medical_equipments/ (NonMedicalConsumableCreate[])
function buildNewEquipment() {
  const select = getCreateSupplierSelect();
  const supplierId = select && select.value ? Number(select.value) : null;

  return drafts.map(function (draft) {
    return {
      supplier_id: supplierId,
      medical_equipment: {
        medical_equipment_name: draft.medical_equipment_name.trim(),
        model: draft.model.trim(),
        serial_number: draft.serial_number.trim(),
        condition: draft.condition.trim(),
      },
    };
  });
}

// Validate drafts and submit to equipment_create.js
async function submitEquipment() {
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

  const equipmentData = buildNewEquipment();
  await create_medical_equipment(equipmentData);
}

async function startCreate() {
  if (equipment.length === 0) {
    const loaded = await get_medical_equipments(1, item_per_page);
    if (loaded.length > 0) {
      equipment = loaded;
      sessionStorage.setItem("current_medical_equipments", JSON.stringify(loaded));
    }
  }

  document.getElementById("quantity").value = 1;
  buildDrafts();
}

function goBack() {
  window.location.href = "equipment.html";
}

function createEquipment() {
  window.open("equipment-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "equipment-edit.html?id=" + encodeURIComponent(id);
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "equipment-details.html?id=" + encodeURIComponent(id);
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
    renderEquipment();
  }
  if (document.querySelector("p.detail#medical_equipment_id")) {
    showDetails();
  }
}

window.onload = init;
