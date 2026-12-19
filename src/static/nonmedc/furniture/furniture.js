// Pagination state
let current_page = 1;
const item_per_page = 50;
let number_of_furnitures = 0;

const host = "/";

let furniture = JSON.parse(sessionStorage.getItem("current_furnitures") || "[]");
if (!Array.isArray(furniture)) {
  furniture = [];
}

/**
 * Normalize a furniture record from the backend payload:
 * - { non_medical_consumable_id, supplier, supplier_id, furnitures: [...] }
 * - { batch_id / non_medical_consumable_id, supplier, supplier_id, furniture: { ... } }
 * - flat { furniture_id, non_medical_consumable_id / batch_id, ... }
 */
function normalizeFurniture(item, targetFurnitureId = null) {
  if (!item) {
    return {
      furniture_id: "",
      batch_id: "",
      supplier_id: "",
      supplier: "",
      furniture_name: "",
      condition: "",
      location: "",
      description: "",
    };
  }

  let nested = item.furniture || null;
  if (!nested && Array.isArray(item.furnitures)) {
    if (targetFurnitureId !== null && targetFurnitureId !== undefined) {
      nested = item.furnitures.find(
        (entry) => String(entry?.furniture_id) === String(targetFurnitureId)
      ) || item.furnitures[0] || null;
    } else {
      nested = item.furnitures[0] || null;
    }
  }
  nested = nested || {};

  const batchObj = item.batch || {};
  const supplierObj = item.supplier && typeof item.supplier === "object"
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
    furniture_id: nested.furniture_id ?? item.furniture_id ?? "",
    batch_id:
      item.batch_id ??
      item.non_medical_consumable_id ??
      nested.non_medical_consumable_id ??
      batchObj.batch_id ??
      nested.batch_id ??
      "",
    supplier_id: item.supplier_id ?? batchObj.supplier_id ?? supplierObj?.supplier_id ?? "",
    supplier: supplierName,
    furniture_name: nested.furniture_name ?? item.furniture_name ?? "",
    condition: nested.condition ?? item.condition ?? "",
    location: nested.location ?? item.location ?? "",
    description: nested.description ?? item.description ?? "",
  };
}

/**
 * Flatten backend responses where each NonMedicalConsumable item contains a `furnitures` list.
 */
function flattenFurnitures(rawData) {
  const items = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
  const rows = [];

  for (const entry of items) {
    if (!entry) continue;

    if (Array.isArray(entry.furnitures)) {
      for (const furn of entry.furnitures) {
        rows.push(
          normalizeFurniture({
            ...entry,
            furniture: furn,
          })
        );
      }
    } else {
      rows.push(normalizeFurniture(entry));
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

// Get total furniture count for pagination
async function get_furnitures_count() {
  try {
    const response = await fetch(`${host}furnitures/count`, {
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
    console.error("Failed to load furniture count:", error);
    return 0;
  }
}

// Get paginated furnitures from the database
async function get_furnitures(page, limit) {
  try {
    const response = await fetch(`${host}furnitures/?page=${page}&limit=${limit}`, {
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
    console.error("Failed to load furnitures:", error);
    return [];
  }
}

// Fetch a single furniture record by ID
async function get_furniture_by_id(id) {
  try {
    const response = await fetch(`${host}furnitures/${id}`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Failed to load furniture details:", error);
    return null;
  }
}

// Render the furniture table and page buttons
async function renderFurniture() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const rawList = await get_furnitures(current_page, item_per_page);
  furniture = rawList;
  sessionStorage.setItem("current_furnitures", JSON.stringify(rawList));

  const rows = flattenFurnitures(rawList);
  let rowsHtml = "";

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];

    rowsHtml += `
      <tr>
        <td>${item.furniture_id}</td>
        <td>${item.batch_id}</td>
        <td>${item.furniture_name}</td>
        <td>${item.condition}</td>
        <td>${item.location}</td>
        <td><a href="furniture-details.html?id=${encodeURIComponent(item.furniture_id)}">DETAILS</a></td>
      </tr>
    `;
  }

  table.tBodies[0].insertAdjacentHTML("beforeend", rowsHtml);

  number_of_furnitures = await get_furnitures_count();
  const pages = document.getElementById("pages");
  if (!pages) return;

  const total_pages = Math.ceil(number_of_furnitures / item_per_page);
  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
      <button id="furniture_page_id_${i}" class="${i === current_page ? "active" : ""}" ${i === current_page ? "disabled" : ""} onclick="change_page(${i})">${i}</button>
    `;
  }
}

function change_page(page) {
  current_page = page;
  renderFurniture();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.querySelector("h1").textContent = "FURNITURE NOT FOUND";
    return;
  }

  const raw = await get_furniture_by_id(id);
  if (!raw) {
    document.querySelector("h1").textContent = "FURNITURE NOT FOUND";
    return;
  }

  sessionStorage.setItem("current_furniture", JSON.stringify(raw));
  const f = normalizeFurniture(raw, id);

  document.getElementById("batch_id").textContent = f.batch_id;
  document.getElementById("supplier_name").textContent = f.supplier;
  document.getElementById("furniture_id").textContent = f.furniture_id;
  document.getElementById("furniture_name").textContent = f.furniture_name;
  document.getElementById("condition").textContent = f.condition;
  document.getElementById("location").textContent = f.location;
  document.getElementById("description").textContent = f.description;
}

const FIELDS = ["furniture_name", "condition", "location", "description"];

let drafts = [];
let currentPage = 0;

function getNextBatchId() {
  const rows = flattenFurnitures(furniture);
  let highest = 0;
  for (let i = 0; i < rows.length; i++) {
    const val = Number(rows[i].batch_id);
    if (!Number.isNaN(val)) {
      highest = Math.max(highest, val);
    }
  }
  return String(highest + 1);
}

function getNextFurnitureId(page) {
  const rows = flattenFurnitures(furniture);
  let highest = 0;
  for (let i = 0; i < rows.length; i++) {
    const val = Number(rows[i].furniture_id);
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

function updateSubmitState() {
  const submit = document.querySelector(".furn-submit");
  const error = document.querySelector(".create-error");

  let missing = 0;
  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      missing++;
    }
  }

  submit.disabled = drafts.length === 0 || missing > 0;

  if (missing > 0) {
    error.textContent = missing + " of " + drafts.length + " furniture still need information.";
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
    drafts[i] = Object.assign({}, source);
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

function getFurnitureIdInput() {
  return (
    document.getElementById("current_furniture_id") ||
    document.getElementById("furniture_id")
  );
}

function showPage() {
  const hasPages = drafts.length > 0;

  FIELDS.forEach(function (key) {
    const input = document.getElementById(key);
    input.disabled = !hasPages;
    input.value = hasPages ? drafts[currentPage][key] : "";
  });

  const idInput = getFurnitureIdInput();
  if (idInput) {
    idInput.value = hasPages ? getNextFurnitureId(currentPage) : "";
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

function getCreateSupplierSelect() {
  return (
    document.getElementById("furniture_create_supplier_select") ||
    document.getElementById("supplier_id")
  );
}

// Payload to be sent to POST /furnitures/ (NonMedicalConsumableCreate[])
function buildNewFurniture() {
  const select = getCreateSupplierSelect();
  const supplierId = select && select.value ? Number(select.value) : null;

  return drafts.map(function (draft) {
    return {
      supplier_id: supplierId,
      furniture: {
        furniture_name: draft.furniture_name.trim(),
        description: draft.description.trim(),
        condition: draft.condition.trim(),
        location: draft.location.trim(),
      },
    };
  });
}

// Validate drafts and submit to furniture_create.js
async function submitFurniture() {
  readPage();

  const supplierSelect = getCreateSupplierSelect();
  if (!supplierSelect || !supplierSelect.value) {
    document.querySelector(".create-error").textContent = "Please select a supplier.";
    supplierSelect?.focus();
    return;
  }

  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      currentPage = i;
      showPage();
      return;
    }
  }

  const furnitureData = buildNewFurniture();
  await create_furniture(furnitureData);
}

async function startCreate() {
  if (furniture.length === 0) {
    const loaded = await get_furnitures(1, item_per_page);
    if (loaded.length > 0) {
      furniture = loaded;
      sessionStorage.setItem("current_furnitures", JSON.stringify(loaded));
    }
  }

  const batchInput = document.getElementById("batch_id");
  if (batchInput) {
    batchInput.value = getNextBatchId();
  }
  document.getElementById("quantity").value = 1;
  buildDrafts();
}

function goBack() {
  window.location.href = "furniture.html";
}

function createFurniture() {
  window.open("furniture-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "furniture-edit.html?id=" + encodeURIComponent(id);
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "furniture-details.html?id=" + encodeURIComponent(id);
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
    renderFurniture();
  }
  if (document.querySelector("p.detail#furniture_id")) {
    showDetails();
  }
}

window.onload = init;
