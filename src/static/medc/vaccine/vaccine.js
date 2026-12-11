const vaccine = [
  {
    batch_id: "3",
    supplier_id: "1",
    supplier: "ABC Supplies Inc.",
    representative_name: "Juan Dela Cruz",
    vaccine_name: "comirnarty",
    doses_per_vial: "4",
    dosage_form: "Liquid Suspension",
    quantity: "800",
    target_disease: "covid-19",
    expiration_date: "12-09-2029",
    storage_condition: "frozen"
  },
  {
    batch_id: "4",
    supplier_id: "2",
    supplier: "AAA Supplies Inc.",
    representative_name: "Lee Ji Eun",
    vaccine_name: "sinovac",
    doses_per_vial: "3",
    dosage_form: "Liquid Suspension",
    quantity: "300",
    target_disease: "covid-19",
    expiration_date: "11-22-2031",
    storage_condition: "frozen"
  }
  ,
];

function renderVaccine() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < vaccine.length; i++) {
    const v = vaccine[i];

    table.innerHTML += `
      <tr>
        <td>${v.batch_id}</td>
        <td>${v.vaccine_name}</td>
        <td>${v.doses_per_vial}</td>
        <td>${v.dosage_form}</td>
        <td>${v.quantity}</td>
        <td>${v.expiration_date}</td>
        <td><a href="#" onclick="openOut(${i})">OUT</a></td>
        <td><a href="vaccine-details.html?id=${v.batch_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteVaccine(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function closeOut() {
  document.getElementById("outGui").remove();
}

function deleteVaccine(index) {
  vaccine.splice(index, 1);
  renderMedicine();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const v = vaccine.find(function (item) {
    return item.batch_id === id;
  });

  if (!v) {
    document.querySelector("h1").textContent = "VACCINE NOT FOUND";
    return;
  }

  for (const key in v) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = v[key];
      } else {
        element.textContent = v[key];
      }
    }
  }

  document.getElementById("supplier_name").textContent =
    v.supplier_id + " - " + v.supplier + " - " + v.representative_name;
}

function goBack() {
  window.location.href = "vaccine.html";
}

function init() {
  if (document.querySelector("table")) {
    renderVaccine();
  }
  if (document.getElementById("batch_id")) {
    showDetails();
  }
}

window.onload = init;

function createVaccine() {
  window.open("vaccine-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "vaccine-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "vaccine-details.html?id=" + id;
}

function openSuppliers() {
  window.open("../../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../../brand/brands.html", "_self");
}

function openMedicalConsumables(){
  window.open("../medical-consumables.html", "_self")
}

function openOut(index) {
  const v = vaccine[index];

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>VACCINE - OUT</h3>
      <p>${v.vaccine_name} (Batch ${v.batch_id})</p>
      <p>Available quantity: ${v.quantity}</p>
      <label>HOW MANY WERE USED?</label>
      <input type="number" id="outQuantity" min="1" max="${v.quantity}">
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
  const available = Number(vaccine[index].quantity);

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  vaccine[index].quantity = String(available - used);
  closeOut();
  renderVaccine();
}