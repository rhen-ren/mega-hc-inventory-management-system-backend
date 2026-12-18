let currentPage = 1;
const itemPerPage = 50;
const host = "/";

async function get_histories(page, limit) {
  const response = await fetch(`${host}histories/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Unable to load history (${response.status}).`);
  }

  const histories = await response.json();
  if (!Array.isArray(histories)) {
    throw new Error("The history response was not a list.");
  }
  return histories;
}

async function getHistoryCount() {
  const response = await fetch(`${host}histories/count`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Unable to load the history count (${response.status}).`);
  }

  const result = await response.json();
  if (!Number.isInteger(result.count) || result.count < 0) {
    throw new Error("The history count response was invalid.");
  }
  return result.count;
}

function getItemName(history) {
  const consumable = history.medical_consumable;
  if (!consumable) {
    return "Unknown item";
  }

  if (consumable.medical_supplies) {
    return consumable.medical_supplies.item_name || "Unknown item";
  }
  if (consumable.medicine) {
    return consumable.medicine.medicine_name || "Unknown item";
  }
  if (consumable.vaccine) {
    return consumable.vaccine.vaccine_name || "Unknown item";
  }
  return "Unknown item";
}

function appendCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value == null ? "" : String(value);
  row.appendChild(cell);
  return cell;
}

function renderPagination(pageCount) {
  const pages = document.getElementById("pages");
  pages.replaceChildren();

  for (let page = 1; page <= pageCount; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(page);
    button.className = page === currentPage ? "active" : "";
    button.disabled = page === currentPage;
    button.addEventListener("click", () => {
      currentPage = page;
      renderHistory();
    });
    pages.appendChild(button);
  }
}

async function renderHistory() {
  const firstName = sessionStorage.getItem("user_first_name") ?? "";
  const userRole = sessionStorage.getItem("user_role") ?? "";

  for (const el of document.getElementsByClassName("account-name")) {
    el.textContent = firstName;
  }
  for (const el of document.getElementsByClassName("role-info")) {
    el.textContent = userRole;
  }

  const tableBody = document.querySelector("#history_table tbody");
  const pages = document.getElementById("pages");
  tableBody.replaceChildren();
  pages.replaceChildren();

  try {
    const historyCount = await getHistoryCount();
    const pageCount = Math.max(1, Math.ceil(historyCount / itemPerPage));
    currentPage = Math.min(currentPage, pageCount);
    const histories = await get_histories(currentPage, itemPerPage);

    histories.sort((a, b) => Number(b.history_id) - Number(a.history_id));
    const latestHistory = new Map();
    for (const history of histories) {
      const current = latestHistory.get(history.batch_id);
      if (!current || Number(history.history_id) > Number(current.history_id)) {
        latestHistory.set(history.batch_id, history);
      }
    }

    if (histories.length === 0) {
      const row = document.createElement("tr");
      const cell = appendCell(row, historyCount === 0 ? "No history records found." : "No records on this page.");
      cell.colSpan = 8;
      tableBody.appendChild(row);
    } else {
      for (const history of histories) {
        const row = document.createElement("tr");
        appendCell(row, history.history_id);
        appendCell(row, history.batch_id);
        appendCell(row, history.in_or_out);
        appendCell(row, history.medical_consumable?.type || "Unknown");
        appendCell(row, getItemName(history));
        appendCell(row, history.quantity);
        appendCell(row, history.time_stamp);

        const actionCell = document.createElement("td");
        const latestForBatch = latestHistory.get(history.batch_id);
        if (
          history.batch_id != null &&
          history.in_or_out === "Out" &&
          latestForBatch &&
          Number(latestForBatch.history_id) === Number(history.history_id)
        ) {
          const revertButton = document.createElement("button");
          revertButton.type = "button";
          revertButton.className = "history-revert";
          revertButton.textContent = "REVERT";
          revertButton.addEventListener("click", () => revertHistory(history.batch_id));
          actionCell.appendChild(revertButton);
        }
        row.appendChild(actionCell);
        tableBody.appendChild(row);
      }
    }

    renderPagination(pageCount);
  } catch (error) {
    console.error(error);
    const row = document.createElement("tr");
    const cell = appendCell(row, "Unable to load history. Please try again.");
    cell.colSpan = 8;
    tableBody.appendChild(row);
  }
}


function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openUserManagement() {
  window.open("../user/user.html", "_self");
}

function openDashboard() {
  window.open("../dashboard/dashboard.html", "_self");
}

function openMedicalConsumables() {
  window.open("../medc/medical-consumables.html", "_self")
}

function openNonMedicalConsumables() {
  window.open("../nonmedc/nonmedical-consumables.html", "_self")
}



window.addEventListener("load", renderHistory);

async function revertHistory(batchId) {
  const currentUser = sessionStorage.getItem("user_id");
  if (!currentUser) {
    alert("Unable to identify the current user. Please sign in again.");
    return;
  }

  try {
    const response = await fetch(`${host}histories/${batchId}/${currentUser}`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      alert(response.status === 401
        ? "Only the user who created the transaction can revert it."
        : "Unable to revert this transaction.");
      return;
    }

    alert("Revert successful.");
    await renderHistory();
  } catch (error) {
    console.error(error);
    alert("Unable to reach the server. Please try again.");
  }
}