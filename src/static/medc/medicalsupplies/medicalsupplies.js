const medsupplies = [
  {
    batch_id: "5",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    medical_supplies_name: "100pc Surgical Mask",
    quantity: "4",
    description: "This is a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"

  },
  {
    batch_id: "6",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    medical_supplies_name: " 20pc N95 Mask",
    quantity: "8",
    description: "This is also a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"
  },
];

function renderMedSupplies() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < medsupplies.length; i++) {
    const m = medsupplies[i];

    table.innerHTML += `
      <tr>
        <td>${m.batch_id}</td>
        <td>${m.medical_supplies_name}</td>
        <td>${m.quantity}</td>
        <td><a href="#" onclick="openOut(${i})">OUT</a></td>
        <td><a href="medsupply-details.html?id=${m.batch_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteMedsupplies(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function deleteMedSupplies(index) {
  medsupplies.splice(index, 1);
  renderMedicine();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const m = medsupplies.find(function (item) {
    return item.batch_id === id;
  });

  if (!m) {
    document.querySelector("h1").textContent = "MEDICAL SUPPLIES NOT FOUND";
    return;
  }

  for (const key in m) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = m[key];
      } else {
        element.textContent = m[key];
      }
    }
  }

  document.getElementById("supplier_name").textContent =
    m.supplier_id + " - " + m.supplier + " - " + m.representative_name;
}

function goBack() {
  window.location.href = "medicalsupplies.html";
}

function init() {
  if (document.querySelector("table")) {
    renderMedSupplies();
  }
  if (document.getElementById("batch_id")) {
    showDetails();
  }
}

window.onload = init;

function createMedSupplies() {
  window.open("medicalsupplies-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "medsupply-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "medsupply-details.html?id=" + id;
}

function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openMedicalConsumables(){
  window.open("../medical-consumables.html", "_self")
}

function openOut(index) {
  const m = medsupplies[index];

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>MEDICAL SUPPLIES - OUT</h3>
      <p>${m.medical_supplies_name} (Batch ${m.batch_id})</p>
      <p>Available quantity: ${m.quantity}</p>
      <label>HOW MANY WERE USED?</label>
      <input type="number" id="outQuantity" min="1" max="${m.quantity}">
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
  const available = Number(medsupplies[index].quantity);

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  medsupplies[index].quantity = String(available - used);
  closeOut();
  renderMedSupplies();
}