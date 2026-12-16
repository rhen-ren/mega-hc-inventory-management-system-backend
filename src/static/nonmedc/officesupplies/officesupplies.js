let current_page = 1;
const item_per_page = 50;
let number_of_office_supplies = 0;
const host = "/";

let officeSupplies = JSON.parse(
  sessionStorage.getItem("current_office_supplies") || "[]"
);
if (!Array.isArray(officeSupplies)) {
  officeSupplies = [];
}

function normalizeOfficeSupply(item, targetId = null) {
  if (!item) {
    return {
      office_supplies_id: "",
      non_medical_consumable_id: "",
      batch_id: "",
      supplier_id: "",
      supplier: "",
      office_supplies_name: "",
      quantity: "",
      description: "",
    };
  }

  let nested = item.office_supplies || null;
  if (!nested && Array.isArray(item.office_supplieses)) {
    nested =
      item.office_supplieses.find(
        (entry) => String(entry?.office_supplies_id) === String(targetId)
      ) ||
      item.office_supplieses[0] ||
      null;
  }
  nested = nested || {};

  const batch = item.batch || {};
  const supplier =
    typeof item.supplier === "object" && item.supplier
      ? item.supplier
      : batch.supplier && typeof batch.supplier === "object"
        ? batch.supplier
        : null;

  return {
    office_supplies_id:
      nested.office_supplies_id ?? item.office_supplies_id ?? "",
    non_medical_consumable_id:
      item.non_medical_consumable_id ??
      nested.non_medical_consumable_id ??
      "",
    batch_id: item.batch_id ?? batch.batch_id ?? nested.batch_id ?? "",
    supplier_id:
      item.supplier_id ?? batch.supplier_id ?? supplier?.supplier_id ?? "",
    supplier:
      typeof item.supplier === "string"
        ? item.supplier
        : supplier?.business_name || "",
    office_supplies_name:
      nested.office_supplies_name ?? item.office_supplies_name ?? "",
    quantity: nested.quantity ?? item.quantity ?? "",
    description: nested.description ?? item.description ?? "",
  };
}

function flattenOfficeSupplies(rawData) {
  const items = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
  const rows = [];

  for (const item of items) {
    if (!item) continue;

    if (Array.isArray(item.office_supplieses)) {
      for (const officeSupply of item.office_supplieses) {
        rows.push(normalizeOfficeSupply({ ...item, office_supplies: officeSupply }));
      }
    } else {
      rows.push(normalizeOfficeSupply(item));
    }
  }

  return rows;
}

async function loadSuppliersSelect(selectElement) {
  if (!selectElement) return;

  try {
    const response = await fetch(
      `${host}suppliers/?page=1&limit=${Number.MAX_SAFE_INTEGER}`,
      { method: "GET", credentials: "include" }
    );
    if (!response.ok) {
      throw new Error(`Supplier request failed (${response.status}).`);
    }

    const items = await response.json();
    if (!Array.isArray(items)) {
      throw new Error("Supplier response was not a list.");
    }

    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      if (item?.business_name) {
        fragment.append(new Option(item.business_name, item.supplier_id));
      }
    });
    selectElement.append(fragment);
  } catch (error) {
    console.error("Failed to load suppliers:", error);
    alert("Unable to load suppliers. Please refresh and try again.");
  }
}

async function get_office_supplies_count() {
  const response = await fetch(`${host}office_supplies/count`, {
    method: "GET",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(`Office Supplies count request failed (${response.status}).`);
  }
  const data = await response.json();
  return Number(data?.count) || 0;
}

async function get_office_supplies(page, limit) {
  const response = await fetch(
    `${host}office_supplies/?page=${page}&limit=${limit}`,
    { method: "GET", credentials: "include" }
  );
  if (!response.ok) {
    throw new Error(`Office Supplies request failed (${response.status}).`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : data ? [data] : [];
}

async function get_office_supply_by_id(id) {
  const response = await fetch(
    `${host}office_supplies/${encodeURIComponent(id)}`,
    { method: "GET", credentials: "include" }
  );
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Office Supply details request failed (${response.status}).`);
  }
  return response.json();
}

async function renderOfficeSupplies() {
  const table = document.querySelector("table");
  if (!table) return;

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const pages = document.getElementById("pages");
  try {
    const rawList = await get_office_supplies(current_page, item_per_page);
    officeSupplies = rawList;
    sessionStorage.setItem("current_office_supplies", JSON.stringify(rawList));

    const rows = flattenOfficeSupplies(rawList);
    const tbody = table.tBodies[0];
    rows.forEach((item) => {
      const row = tbody.insertRow();
      [item.batch_id, item.office_supplies_name, item.quantity].forEach((value) => {
        row.insertCell().textContent = value;
      });

      const outCell = row.insertCell();
      const outLink = document.createElement("a");
      outLink.href = "#";
      outLink.textContent = "OUT";
      outLink.addEventListener("click", (event) => {
        event.preventDefault();
        openOut(item);
      });
      outCell.append(outLink);

      const detailsCell = row.insertCell();
      const detailsLink = document.createElement("a");
      detailsLink.href =
        `officesupplies-details.html?id=${encodeURIComponent(item.office_supplies_id)}`;
      detailsLink.textContent = "DETAILS";
      detailsCell.append(detailsLink);
    });

    number_of_office_supplies = await get_office_supplies_count();
    if (!pages) return;

    const totalPages = Math.ceil(number_of_office_supplies / item_per_page);
    pages.innerHTML = "";
    for (let page = 1; page <= totalPages; page++) {
      const button = document.createElement("button");
      button.id = `office_supplies_page_id_${page}`;
      button.textContent = page;
      button.className = page === current_page ? "active" : "";
      button.disabled = page === current_page;
      button.addEventListener("click", () => change_page(page));
      pages.append(button);
    }
  } catch (error) {
    console.error("Failed to load Office Supplies:", error);
    if (pages) pages.textContent = "Unable to load Office Supplies.";
  }
}

function change_page(page) {
  current_page = page;
  renderOfficeSupplies();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.querySelector("h1").textContent = "OFFICE SUPPLY NOT FOUND";
    return;
  }

  try {
    const raw = await get_office_supply_by_id(id);
    if (!raw) {
      document.querySelector("h1").textContent = "OFFICE SUPPLY NOT FOUND";
      return;
    }

    sessionStorage.setItem("current_office_supply", JSON.stringify(raw));
    const item = normalizeOfficeSupply(raw, id);
    [
      "batch_id",
      "office_supplies_id",
      "office_supplies_name",
      "quantity",
      "description",
    ].forEach((key) => {
      const element = document.getElementById(key);
      if (element) element.textContent = item[key];
    });
    const supplierElement = document.getElementById("supplier_name");
    if (supplierElement) {
      supplierElement.textContent = item.supplier_id
        ? `${item.supplier_id} - ${item.supplier}`
        : item.supplier;
    }
  } catch (error) {
    console.error("Failed to load Office Supply details:", error);
    document.querySelector("h1").textContent = "UNABLE TO LOAD OFFICE SUPPLY";
  }
}

function openOut(item) {
  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";

  const box = document.createElement("div");
  box.className = "out-gui-box";
  const heading = document.createElement("h3");
  heading.textContent = "OFFICE SUPPLIES - OUT";
  const itemName = document.createElement("p");
  itemName.textContent = `${item.office_supplies_name} (Batch ${item.batch_id})`;
  const available = document.createElement("p");
  available.textContent = `Available quantity: ${item.quantity}`;
  const label = document.createElement("label");
  label.htmlFor = "outQuantity";
  label.textContent = "HOW MANY WERE USED?";
  const input = document.createElement("input");
  input.type = "number";
  input.id = "outQuantity";
  input.min = "1";
  input.max = item.quantity;
  const error = document.createElement("p");
  error.className = "out-gui-error";
  error.id = "outError";
  const buttons = document.createElement("div");
  buttons.className = "out-gui-buttons";
  const cancel = document.createElement("button");
  cancel.className = "cancel";
  cancel.textContent = "CANCEL";
  cancel.addEventListener("click", closeOut);
  const confirm = document.createElement("button");
  confirm.className = "submit";
  confirm.textContent = "CONFIRM";
  confirm.addEventListener("click", () => confirmOut(item));

  buttons.append(cancel, confirm);
  box.append(heading, itemName, available, label, input, error, buttons);
  outGui.append(box);
  document.body.append(outGui);
}

function closeOut() {
  document.getElementById("outGui")?.remove();
}

async function confirmOut(item) {
  const used = Number(document.getElementById("outQuantity").value);
  const available = Number(item.quantity);
  const error = document.getElementById("outError");

  if (!Number.isInteger(used) || used < 1) {
    error.textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    error.textContent = "Cannot be more than the available quantity.";
    return;
  }

  try {
    const response = await fetch(
      `${host}office_supplies/${encodeURIComponent(item.office_supplies_id)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity_out: used }),
      }
    );
    if (!response.ok) {
      throw new Error(`Office Supplies stock update failed (${response.status}).`);
    }
    closeOut();
    await renderOfficeSupplies();
  } catch (requestError) {
    console.error("Failed to update Office Supplies quantity:", requestError);
    error.textContent = "Unable to update quantity. Please try again.";
  }
}

function createOfficeSupplies() {
  window.location.href = "officesupplies-create.html";
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = `officesupplies-edit.html?id=${encodeURIComponent(id || "")}`;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = `officesupplies-details.html?id=${encodeURIComponent(id || "")}`;
}

function goBack() {
  window.location.href = "officesupplies.html";
}

function openSuppliers() {
  window.location.href = "../../supplier/suppliers.html";
}

function openBrand() {
  window.location.href = "../../brand/brands.html";
}

function openMedicalConsumables() {
  window.location.href = "../../medc/medical-consumables.html";
}

function openNonMedicalConsumables() {
  window.location.href = "../nonmedical-consumables.html";
}

function openUserManagement() {
  window.location.href = "../../user/user.html";
}

function openHistory() {
  window.location.href = "../../history/history.html";
}

function populateUserProfile() {
  const firstName = sessionStorage.getItem("user_first_name") || "";
  const userRole = sessionStorage.getItem("user_role") || "";
  document.querySelectorAll(".account-name").forEach((element) => {
    element.textContent = firstName;
  });
  document.querySelectorAll(".role-info").forEach((element) => {
    element.textContent = userRole;
  });
}

function init() {
  populateUserProfile();
  if (document.querySelector("table")) {
    renderOfficeSupplies();
  } else if (document.getElementById("office_supplies_id")) {
    showDetails();
  }
}

window.onload = init;
