const equipment = [
  {
    batch_id: "12",
    medical_equipment_id: "1",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    medical_equipment_name: "Equipment 1",
    model: "ABC-DEF",
    serial_number: "976723",
    condition: "Good",
  },
  {
    batch_id: "12",
    medical_equipment_id: "2",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    medical_equipment_name: "Equipment 2",
    model: "JSD-293",
    serial_number: "68416",
    condition: "Damaged",
  },
  {
    batch_id: "13",
    medical_equipment_id: "3",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    medical_equipment_name: "Equipment 3",
    model: "EIO-398",
    serial_number: "8347",
    condition: "Beyond Repair",
  },
];

function renderEquipment() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < equipment.length; i++) {
    const e = equipment[i];

    table.innerHTML += `
      <tr>
        <td>${e.medical_equipment_id}</td>
        <td>${e.batch_id}</td>
        <td>${e.medical_equipment_name}</td>
        <td>${e.model}</td>
        <td>${e.condition}</td>
        <td><a href="equipment-details.html?id=${e.medical_equipment_id}">DETAILS</a></td>
        <td><a href="#" onclick="openDelete(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function openDelete(index) {
  const e = equipment[index];

  const batchCount = equipment.filter(function (item) {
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
      <h3>DELETE EQUIPMENT</h3>
      <p>${e.medical_equipment_name} (Equipment ID ${e.medical_equipment_id})</p>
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
  equipment.splice(index, 1);
  closeDelete();
  renderEquipment();
}

function deleteBatch(batchId) {
  for (let i = equipment.length - 1; i >= 0; i--) {
    if (equipment[i].batch_id === batchId) {
      equipment.splice(i, 1);
    }
  }
  closeDelete();
  renderEquipment();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const e = equipment.find(function (item) {
    return item.medical_equipment_id === id;
  });

  if (!e) {
    document.querySelector("h1").textContent = "EQUIPMENT NOT FOUND";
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

const FIELDS = ["medical_equipment_name", "model", "serial_number", "condition"];

const SHARED_FIELDS = ["medical_equipment_name", "model", "condition"];

let drafts = [];
let currentPage = 0;

function getNextBatchId() {
  let highest = 0;
  for (let i = 0; i < equipment.length; i++) {
    highest = Math.max(highest, Number(equipment[i].batch_id));
  }
  return String(highest + 1);
}

function getNextEquipmentId(page) {
  let highest = 0;
  for (let i = 0; i < equipment.length; i++) {
    highest = Math.max(highest, Number(equipment[i].medical_equipment_id));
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

function buildNewEquipment() {
  const select = document.getElementById("supplier_id");
  const parts = select.options[select.selectedIndex].text.split(" - ");
  const batchId = getNextBatchId();

  return drafts.map(function (draft, i) {
    return {
      batch_id: batchId,
      medical_equipment_id: getNextEquipmentId(i),
      supplier_id: select.value,
      supplier: parts[1],
      representative_name: parts[2],
      medical_equipment_name: draft.medical_equipment_name,
      model: draft.model,
      serial_number: draft.serial_number,
      condition: draft.condition,
    };
  });
}

function submitEquipment() {
  readPage();

  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      currentPage = i;
      showPage();
      return;
    }
  }

  console.log("Ready to save:", buildNewEquipment());
}

function startCreate() {
  document.getElementById("batch_id").value = getNextBatchId();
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
  window.location.href = "equipment-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "equipment-details.html?id=" + id;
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

function init() {
  if (document.querySelector(".furn-pages")) {
    startCreate();
    return;
  }
  if (document.querySelector("table")) {
    renderEquipment();
  }
  if (document.getElementById("medical_equipment_id")) {
    showDetails();
  }
}

window.onload = init;

function openNonMedicalConsumables(){
  window.open("../nonmedical-consumables.html", "_self");
}