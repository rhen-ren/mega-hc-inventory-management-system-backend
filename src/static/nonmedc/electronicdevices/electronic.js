const electronic = [
  {
    batch_id: "15",
    electronic_device_id: "1",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    electronic_device_name: "Laptop",
    model: "Tuf Gaming A15",
    serial_number: "837GD7",
    assigned_department: "Laboratory",
    condition: "Like New",
  },
  {
    batch_id: "16",
    electronic_device_id: "2",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    electronic_device_name: "Laptop",
    model: "Nitro V5",
    serial_number: "83HS98",
    assigned_department: "Laboratory",
    condition: "Fair",
  },
  {
    batch_id: "16",
    electronic_device_id: "3",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    electronic_device_name: "Laptop",
    model: "Nitro V5",
    serial_number: "83HS99",
    assigned_department: "Laboratory",
    condition: "Fair",
  },
];

function renderElectronic() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < electronic.length; i++) {
    const e = electronic[i];

    table.innerHTML += `
      <tr>
        <td>${e.electronic_device_id}</td>
        <td>${e.batch_id}</td>
        <td>${e.electronic_device_name}</td>
        <td>${e.model}</td>
        <td>${e.assigned_department}</td>
        <td>${e.condition}</td>
        <td><a href="electronic-details.html?id=${e.electronic_device_id}">DETAILS</a></td>
        <td><a href="#" onclick="openDelete(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function openDelete(index) {
  const e = electronic[index];

  const batchCount = electronic.filter(function (item) {
    return item.batch_id === e.batch_id;
  }).length;

  let allButton = "";
  if (batchCount > 1) {
    allButton = `<button class="submit" onclick="deleteBatch('${e.batch_id}')">DELETE ALL IN BATCH (${batchCount})</button>`;
  }

  const deleteGui = document.createElement("div");
  deleteGui.className = "delete-gui-bg";
  deleteGui.innerHTML = `
    <div class="delete-gui-box">
      <h3>DELETE ELECTRONIC DEVICE</h3>
      <p>${e.electronic_device_name} (Device ID ${e.electronic_device_id})</p>
      <p>Batch ${e.batch_id} has ${batchCount} record(s).</p>
      <p>What do you want to delete?</p>
      <div class="delete-gui-buttons">
        <button class="submit" onclick="deleteOne(${index})">DELETE THIS RECORD ONLY</button>
        ${allButton}
        <button class="cancel" onclick="closeDelete()">CANCEL</button>
      </div>
    </div>
  `;
  document.body.appendChild(deleteGui);
}

function closeDelete() {
  document.querySelector(".delete-gui-bg").remove();
}

function deleteOne(index) {
  electronic.splice(index, 1);
  closeDelete();
  renderElectronic();
}

function deleteBatch(batchId) {
  for (let i = electronic.length - 1; i >= 0; i--) {
    if (electronic[i].batch_id === batchId) {
      electronic.splice(i, 1);
    }
  }
  closeDelete();
  renderElectronic();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const e = electronic.find(function (item) {
    return item.electronic_device_id === id;
  });

  if (!e) {
    document.querySelector("h1").textContent = "ELECTRONIC DEVICE NOT FOUND";
    return;
  }

  for (const key in e) {
    const element = document.getElementById(key);
    if (element) {
      if (
        element.tagName === "INPUT" ||
        element.tagName === "SELECT" ||
        element.tagName === "TEXTAREA"
      ) {
        element.value = e[key];
      } else {
        element.textContent = e[key];
      }
    }
  }

  const supplierName = document.getElementById("supplier_name");
  if (supplierName) {
    supplierName.textContent =
      e.supplier_id + " - " + e.supplier + " - " + e.representative_name;
  }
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

function getNextBatchId() {
  let highest = 0;
  for (let i = 0; i < electronic.length; i++) {
    highest = Math.max(highest, Number(electronic[i].batch_id));
  }
  return String(highest + 1);
}

function getNextElectronicId(page) {
  let highest = 0;
  for (let i = 0; i < electronic.length; i++) {
    highest = Math.max(highest, Number(electronic[i].electronic_device_id));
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

function buildNewElectronic() {
  const select = document.getElementById("supplier_id");
  const parts = select.options[select.selectedIndex].text.split(" - ");
  const batchId = getNextBatchId();

  return drafts.map(function (draft, i) {
    return {
      batch_id: batchId,
      electronic_device_id: getNextElectronicId(i),
      supplier_id: select.value,
      supplier: parts[1],
      representative_name: parts[2],
      electronic_device_name: draft.electronic_device_name,
      model: draft.model,
      serial_number: draft.serial_number,
      assigned_department: draft.assigned_department,
      condition: draft.condition,
    };
  });
}

function submitElectronic() {
  readPage();

  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      currentPage = i;
      showPage();
      return;
    }
  }

  console.log("Ready to save:", buildNewElectronic());
}

function startCreate() {
  document.getElementById("batch_id").value = getNextBatchId();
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
  window.location.href = "electronic-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "electronic-details.html?id=" + id;
}

function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openMedicalConsumables() {
  window.open("../../medc/medical-consumables.html", "_self");
}

function openNonMedicalConsumables() {
  window.open("../non-medical-consumables.html", "_self");
}

function init() {
  if (document.querySelector(".furn-pages")) {
    startCreate();
    return;
  }
  if (document.querySelector("table")) {
    renderElectronic();
  }
  if (document.getElementById("electronic_device_id")) {
    showDetails();
  }
}

window.onload = init;

function openNonMedicalConsumables(){
  window.open("../nonmedical-consumables.html", "_self");
}