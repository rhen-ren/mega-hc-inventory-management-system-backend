const officeSupplies = [
  {
    batch_id: "7",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    office_supplies_name: "100pc A4 Bond Paper",
    quantity: "4",
    description: "This is a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"

  },
  {
    batch_id: "8",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    office_supplies_name: " 20pc Long Bond Paper",
    quantity: "8",
    description: "This is also a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"
  },
];

function renderOfficeSupplies() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < officeSupplies.length; i++) {
    const o = officeSupplies[i];

    table.innerHTML += `
      <tr>
        <td>${o.batch_id}</td>
        <td>${o.office_supplies_name}</td>
        <td>${o.quantity}</td>
        <td><a href="#" onclick="openOut(${i})">OUT</a></td>
        <td><a href="officesupplies-details.html?id=${o.batch_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteMedsupplies(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function deleteMedSupplies(index) {
  officeSupplies.splice(index, 1);
  renderMedicine();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const o = officeSupplies.find(function (item) {
    return item.batch_id === id;
  });

  if (!o) {
    document.querySelector("h1").textContent = "OFFICE SUPPLIES NOT FOUND";
    return;
  }

  for (const key in o) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = o[key];
      } else {
        element.textContent = o[key];
      }
    }
  }

  document.getElementById("supplier_name").textContent =
    o.supplier_id + " - " + o.supplier + " - " + o.representative_name;
}

function goBack() {
  window.location.href = "officesupplies.html";
}

function init() {
  if (document.querySelector("table")) {
    renderOfficeSupplies();
  }
  if (document.getElementById("batch_id")) {
    showDetails();
  }
}

window.onload = init;

function createOfficeSupplies() {
  window.open("officesupplies-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "officesupplies-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "officesupplies-details.html?id=" + id;
}

function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openMedicalConsumables(){
  window.open("../../medc/medical-consumables.html", "_self")
}

function openOut(index) {
  const o = officeSupplies[index];

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>OFFICE SUPPLIES - OUT</h3>
      <p>${o.office_supplies_name} (Batch ${o.batch_id})</p>
      <p>Available quantity: ${o.quantity}</p>
      <label>HOW MANY WERE USED?</label>
      <input type="number" id="outQuantity" min="1" max="${o.quantity}">
      <p class="out-gui-error" id="outError"></p>
      <div class="out-gui-buttons">
        <button class="cancel" onclick="closeOut()">CANCEL</button>
        <button class="submit" onclick="confirmOut(${index})">CONFIRM</button>
      </div>
    </div>
  `;
  document.body.appendChild(outGui);
}

function closeOut() {
  document.getElementById("outGui").remove();
}

function confirmOut(index) {
  const used = Number(document.getElementById("outQuantity").value);
  const available = Number(officeSupplies[index].quantity);

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  officeSupplies[index].quantity = String(available - used);
  closeOut();
  renderOfficeSupplies();
}

function openNonMedicalConsumables(){
  window.open("../nonmedical-consumables.html", "_self");
}
