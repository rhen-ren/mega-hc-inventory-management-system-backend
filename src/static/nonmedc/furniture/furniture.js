const furniture = [
  {
    batch_id: "10",
    furniture_id: "1",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    furniture_name: "Office Chair",
    condition: "Good",
    location: "Waiting Area",
    description: "This is a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH",
  },
  {
    batch_id: "10",
    furniture_id: "2",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    furniture_name: "Office Chair",
    condition: "Good",
    location: "Waiting Area",
    description: "This is also a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH",
  },
  {
    batch_id: "11",
    furniture_id: "3",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    furniture_name: "Office Chair",
    condition: "Good",
    location: "Waiting Area",
    description: "opis tser",
  },
];

function renderFurniture() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];

    table.innerHTML += `
      <tr>
        <td>${f.furniture_id}</td>
        <td>${f.batch_id}</td>
        <td>${f.furniture_name}</td>
        <td>${f.condition}</td>
        <td>${f.location}</td>
        <td><a href="furniture-details.html?id=${f.furniture_id}">DETAILS</a></td>
        <td><a href="#" onclick="openDelete(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function openDelete(index) {
  const f = furniture[index];

  const batchCount = furniture.filter(function (item) {
    return item.batch_id === f.batch_id;
  }).length;

  let allButton = "";
  if (batchCount > 1) {
    allButton = `<button class="submit" onclick="deleteBatch('${f.batch_id}')">DELETE ALL IN BATCH (${batchCount})</button>`;
  }

  const deleteGui = document.createElement("div");
  deleteGui.className = "delete-gui-bg";
  deleteGui.innerHTML = `
    <div class="delete-gui-box">
      <h3>DELETE FURNITURE</h3>
      <p>${f.furniture_name} (Furniture ID ${f.furniture_id})</p>
      <p>Batch ${f.batch_id} has ${batchCount} record(s).</p>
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
  furniture.splice(index, 1);
  closeDelete();
  renderFurniture();
}

function deleteBatch(batchId) {
  for (let i = furniture.length - 1; i >= 0; i--) {
    if (furniture[i].batch_id === batchId) {
      furniture.splice(i, 1);
    }
  }
  closeDelete();
  renderFurniture();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const f = furniture.find(function (item) {
    return item.furniture_id === id;
  });

  if (!f) {
    document.querySelector("h1").textContent = "FURNITURE NOT FOUND";
    return;
  }

  for (const key in f) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = f[key];
      } else {
        element.textContent = f[key];
      }
    }
  }

  const supplierName = document.getElementById("supplier_name");
  if (supplierName) {
    supplierName.textContent =
      f.supplier_id + " - " + f.supplier + " - " + f.representative_name;
  }
}

const FIELDS = ["furniture_name", "condition", "location", "description"];

let drafts = [];      
let currentPage = 0;  

function getNextBatchId() {
  let highest = 0;
  for (let i = 0; i < furniture.length; i++) {
    highest = Math.max(highest, Number(furniture[i].batch_id));
  }
  return String(highest + 1);
}

function getNextFurnitureId(page) {
  let highest = 0;
  for (let i = 0; i < furniture.length; i++) {
    highest = Math.max(highest, Number(furniture[i].furniture_id));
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

function buildNewFurniture() {
  const select = document.getElementById("supplier_id");
  const parts = select.options[select.selectedIndex].text.split(" - ");
  const batchId = getNextBatchId();

  return drafts.map(function (draft, i) {
    return {
      batch_id: batchId,
      furniture_id: getNextFurnitureId(i),
      supplier_id: select.value,
      supplier: parts[1],
      representative_name: parts[2],
      furniture_name: draft.furniture_name,
      condition: draft.condition,
      location: draft.location,
      description: draft.description,
    };
  });
}

function submitFurniture() {
  readPage();

  for (let i = 0; i < drafts.length; i++) {
    if (!isComplete(drafts[i])) {
      currentPage = i;
      showPage();
      return;
    }
  }

  console.log("Ready to save:", buildNewFurniture()); 
}

function startCreate() {
  document.getElementById("batch_id").value = getNextBatchId();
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
  window.location.href = "furniture-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "furniture-details.html?id=" + id;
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
    renderFurniture();
  }
  if (document.getElementById("furniture_id")) {
    showDetails();
  }
}

window.onload = init;

function openNonMedicalConsumables(){
  window.open("../nonmedical-consumables.html", "_self");
}