const medicine = [
  {
    batch_id: "1",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    medicine_name: "biogesic",
    dosage_strength: "500mg",
    form: "Tablet",
    quantity: "500",
    expiration_date: "12-09-2027",
  },
  {
    batch_id: "2",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    medicine_name: "solmux",
    dosage_strength: "500mg",
    form: "Capsule",
    quantity: "300",
    expiration_date: "02-27-2029",
  },
];

function renderMedicine() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < medicine.length; i++) {
    const m = medicine[i];

    table.innerHTML += `
      <tr>
        <td>${m.batch_id}</td>
        <td>${m.medicine_name}</td>
        <td>${m.dosage_strength}</td>
        <td>${m.form}</td>
        <td>${m.quantity}</td>
        <td>${m.expiration_date}</td>
        <td><a href="#" onclick="openOut(${i})">OUT</a></td>
        <td><a href="medicine-details.html?id=${m.batch_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteMedicine(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function deleteMedicine(index) {
  medicine.splice(index, 1);
  renderMedicine();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const m = medicine.find(function (item) {
    return item.batch_id === id;
  });

  if (!m) {
    document.querySelector("h1").textContent = "MEDICINE NOT FOUND";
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
  window.location.href = "medicine.html";
}

function init() {
  if (document.querySelector("table")) {
    renderMedicine();
  }
  if (document.getElementById("batch_id")) {
    showDetails();
  }
}

window.onload = init;

function createMedicine() {
  window.open("medicine-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "medicine-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "medicine-details.html?id=" + id;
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
  const m = medicine[index];

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>MEDICINE - OUT</h3>
      <p>${m.medicine_name} (Batch ${m.batch_id})</p>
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
  const available = Number(medicine[index].quantity);

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  medicine[index].quantity = String(available - used);
  closeOut();
  renderMedicine();
}