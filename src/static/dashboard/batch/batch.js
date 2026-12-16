const host = "/";
const batchesPerPage = 25;

let batches = [];
let filteredBatches = [];
let currentPage = 1;
let sortAscending = true;

async function fetchBatches() {
  const response = await fetch(`${host}batches/`, {
    method: "GET",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(`Batch request failed (${response.status}).`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Batch response was not a list.");
  }
  return data;
}

function renderBatch() {
  const table = document.querySelector("table");
  if (!table) return;

  const tbody = table.tBodies[0];
  tbody.replaceChildren();

  const start = (currentPage - 1) * batchesPerPage;
  const pageItems = filteredBatches.slice(start, start + batchesPerPage);
  if (pageItems.length === 0) {
    const row = tbody.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.textContent = "No batches found.";
  }

  pageItems.forEach((batch) => {
    const row = tbody.insertRow();
    [batch.batch_id, batch.type, batch.name, batch.quantity].forEach((value) => {
      row.insertCell().textContent = value;
    });

    const detailsCell = row.insertCell();
    const detailsLink = document.createElement("a");
    detailsLink.href = `batch-details.html?id=${encodeURIComponent(batch.batch_id)}`;
    detailsLink.textContent = "DETAILS";
    detailsCell.append(detailsLink);
  });

  const sortHeader = document.querySelector(".sort-th");
  if (sortHeader) {
    sortHeader.textContent = `BATCH ID ${sortAscending ? "▲" : "▼"}`;
  }
  renderPages();
}

function renderPages() {
  const pages = document.getElementById("pages");
  if (!pages) return;

  pages.replaceChildren();
  const totalPages = Math.ceil(filteredBatches.length / batchesPerPage);
  for (let page = 1; page <= totalPages; page++) {
    const button = document.createElement("button");
    button.textContent = page;
    button.className = page === currentPage ? "active" : "";
    button.disabled = page === currentPage;
    button.addEventListener("click", () => {
      currentPage = page;
      renderBatch();
    });
    pages.append(button);
  }
}

function sortBatch() {
  sortAscending = !sortAscending;
  filteredBatches.sort(
    (left, right) =>
      (Number(left.batch_id) - Number(right.batch_id)) * (sortAscending ? 1 : -1)
  );
  renderBatch();
}

function searchBatches() {
  const searchField = document.getElementById("batch-search");
  const filter = document.getElementById("batch-filter");
  if (!searchField || !filter) return;

  const query = searchField.value.trim().toLocaleLowerCase();
  const field = filter.value;
  filteredBatches = batches.filter((batch) => {
    if (!query) return true;
    if (field === "batch_id") return String(batch.batch_id).includes(query);
    if (field === "type") return String(batch.type).toLocaleLowerCase().includes(query);
    if (field === "name") return String(batch.name).toLocaleLowerCase().includes(query);
    return [batch.batch_id, batch.type, batch.name].some((value) =>
      String(value).toLocaleLowerCase().includes(query)
    );
  });
  filteredBatches.sort(
    (left, right) =>
      (Number(left.batch_id) - Number(right.batch_id)) * (sortAscending ? 1 : -1)
  );
  currentPage = 1;
  renderBatch();
}

async function loadBatchDetails() {
  const batchId = new URLSearchParams(window.location.search).get("id");
  if (!batchId) {
    document.querySelector("h1").textContent = "BATCH NOT FOUND";
    return;
  }

  try {
    const response = await fetch(`${host}batches/${encodeURIComponent(batchId)}`, {
      method: "GET",
      credentials: "include",
    });
    if (response.status === 404) {
      document.querySelector("h1").textContent = "BATCH NOT FOUND";
      return;
    }
    if (!response.ok) {
      throw new Error(`Batch details request failed (${response.status}).`);
    }

    const batch = await response.json();
    document.getElementById("batch_id").textContent = batch.batch_id;
    document.getElementById("type").textContent = batch.type;
    document.getElementById("name").textContent = batch.name;
    document.getElementById("quantity").textContent = batch.quantity;
    document.getElementById("supplier_name").textContent = batch.supplier_name || "N/A";
    document.getElementById("batch-category").textContent =
      batch.is_medical_consumable ? "Medical Consumable" : "Non-medical Consumable";
  } catch (error) {
    console.error("Failed to load batch details:", error);
    document.getElementById("batch-status").textContent =
      "Batch details could not be loaded.";
  }
}

async function loadBatchPage() {
  populateUserProfile();

  if (document.getElementById("batch-details")) {
    await loadBatchDetails();
    return;
  }

  const status = document.getElementById("batch-status");
  try {
    batches = await fetchBatches();
    filteredBatches = [...batches].sort(
      (left, right) => Number(left.batch_id) - Number(right.batch_id)
    );
    if (document.getElementById("batch-search")) {
      document.getElementById("batch-search").addEventListener("input", searchBatches);
      document.getElementById("batch-filter").addEventListener("change", searchBatches);
    }
    renderBatch();
  } catch (error) {
    console.error("Failed to load batches:", error);
    if (status) status.textContent = "Batches could not be loaded.";
  }
}

function populateUserProfile() {
  document.querySelectorAll(".account-name").forEach((element) => {
    element.textContent = sessionStorage.getItem("user_first_name") || "";
  });
  document.querySelectorAll(".role-info").forEach((element) => {
    element.textContent = sessionStorage.getItem("user_role") || "";
  });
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
  window.location.href = "../../nonmedc/nonmedical-consumables.html";
}

function openUserManagement() {
  window.location.href = "../../user/user.html";
}

function openHistory() {
  window.location.href = "../../history/history.html";
}

function openSearchBatch() {
  window.location.href = "search-batch.html";
}

function backtoBatch() {
  window.location.href = "batch.html";
}

function goBack() {
  window.location.href = "../dashboard.html";
}

async function logout() {
  try {
    const response = await fetch(`${host}users/logout`, {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(`Logout request failed (${response.status}).`);
    }
    sessionStorage.clear();
    window.location.href = "../../login/login.html";
  } catch (error) {
    console.error("Failed to log out:", error);
    alert("Unable to log out. Please try again.");
  }
}

window.addEventListener("DOMContentLoaded", loadBatchPage);
