// const vaccine = [
//   {
//     batch_id: "3",
//     supplier_id: "1",
//     supplier: "ABC Supplies Inc.",
//     representative_name: "Juan Dela Cruz",
//     vaccine_name: "comirnarty",
//     doses_per_vial: "4",
//     dosage_form: "Liquid Suspension",
//     quantity: "800",
//     target_disease: "covid-19",
//     expiration_date: "12-09-2029",
//     storage_condition: "frozen"
//   },
//   {
//     batch_id: "4",
//     supplier_id: "2",
//     supplier: "AAA Supplies Inc.",
//     representative_name: "Lee Ji Eun",
//     vaccine_name: "sinovac",
//     doses_per_vial: "3",
//     dosage_form: "Liquid Suspension",
//     quantity: "300",
//     target_disease: "covid-19",
//     expiration_date: "11-22-2031",
//     storage_condition: "frozen"
//   }
//   ,
// ];

// para sa paging
current_page = 1;
item_per_page = 50;
number_of_vaccines = 0;

host = "/";

async function get_vaccines_count() {
  try {
    response = await fetch(`${host}vaccines/count`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    data = await response.json();
    return data.count;
  }
  catch (error) {

  }
}

// get vaccines from the database
async function get_vaccines(page, limit) {
  response = await fetch(`${host}vaccines/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const v = await response.json();

  return v;
}

async function renderVaccine() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const v = await get_vaccines(current_page, item_per_page);
  sessionStorage.setItem("current_medicines", JSON.stringify(v));

  for (let i = 0; i < v.length; i++) {

    table.innerHTML += `
      <tr>
        <td>${v[i].batch_id}</td>
        <td>${v[i].vaccine.vaccine_name}</td>
        <td>${v[i].vaccine.doses_per_vial}</td>
        <td>${v[i].vaccine.dosage_form}</td>
        <td>${v[i].quantity}</td>
        <td>${v[i].expiration_date}</td>
        <td><a href="#" onclick="openOut(${v[i].batch_id})">OUT</a></td>
        <td><a href="vaccine-details.html?id=${v[i].batch_id}">DETAILS</a></td>
      </tr>
    `;
  }


  //creates the page buttons
  number_of_vaccines = await get_vaccines_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_vaccines / item_per_page);

  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
        <button id="medicine_page_id: ${i}" class="${i === current_page ? 'active' : ''}" ${i === current_page ? 'disabled' : ''} onclick="change_page(${i})">${i}</button>
    `;
  }
}

function change_page(page) {

  current_page = page;

  renderMedicine();
}

function closeOut() {
  document.getElementById("outGui").remove();
}

function deleteVaccine(index) {
  vaccine.splice(index, 1);
  renderMedicine();
}

async function showDetails() {
  const batch_id = new URLSearchParams(window.location.search).get("id");

  // const v = vaccine.find(function (item) {
  //   return item.batch_id === id;
  // });

  response = await fetch(`${host}vaccines/${batch_id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const v = await response.json();
  // store this vac in session
  sessionStorage.setItem("current_vaccine", JSON.stringify(v));

  // if (!v) {
  //   document.querySelector("h1").textContent = "VACCINE NOT FOUND";
  //   return;
  // }

  // for (const key in v) {
  //   const element = document.getElementById(key);
  //   if (element) {
  //     if (element.tagName === "INPUT" || element.tagName === "SELECT") {
  //       element.value = v[key];
  //     } else {
  //       element.textContent = v[key];
  //     }
  //   }
  // }

  // document.getElementById("supplier_name").textContent =
  //   v.supplier_id + " - " + v.supplier + " - " + v.representative_name;

  document.getElementById("batch_id").textContent = v.batch_id;
  document.getElementById("supplier_name").textContent = v.supplier;
  document.getElementById("vaccine_name").textContent = v.vaccine.vaccine_name;
  document.getElementById("doses_per_vial").textContent = v.vaccine.doses_per_vial;
  document.getElementById("dosage_form").textContent = v.vaccine.dosage_form;
  document.getElementById("quantity").textContent = v.quantity;
  document.getElementById("expiration_date").textContent = v.expiration_date;
  document.getElementById("target_disease").textContent = v.vaccine.target_disease;
  document.getElementById("storage_condition").textContent = v.vaccine.storage_condition;
}

function goBack() {
  window.location.href = "vaccine.html";
}

function init() {
  const firstName = sessionStorage.getItem("user_first_name") ?? "";
  const userRole = sessionStorage.getItem("user_role") ?? "";

  for (const el of document.getElementsByClassName("account-name")) {
    el.textContent = firstName;
  }

  for (const el of document.getElementsByClassName("role-info")) {
    el.textContent = userRole;
  }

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

function openUserManagement() {
  window.open("../../user/user.html", "_self")
}

function openHistory() {
  window.open("../../history/history.html", "_self")
}

function openNonMedicalConsumables() {
  window.open("../../nonmedc/nonmedical-consumables.html", "_self")
}

async function openOut(index) {

  response = await fetch(`${host}vaccines/${index}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const v = await response.json();

  sessionStorage.setItem("current_vaccine", JSON.stringify(v));

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>VACCINE - OUT</h3>
      <p>${v.vaccine.vaccine_name} (Batch ${v.batch_id})</p>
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

async function confirmOut(index) {
  const batch_id = JSON.parse(sessionStorage.getItem("current_vaccine")).batch_id;
  const used = Number(document.getElementById("outQuantity").value);
  const available = JSON.parse(sessionStorage.getItem("current_medicine")).quantity;

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  response = await fetch(`${host}vaccines/${batch_id}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        quantity_out: used,
        vaccine: {
          user_id: Number(sessionStorage.getItem("user_id"))
        }

      })
    }
  );

  if (response.ok) {
    alert("OUT Successful");
  }

  // vaccine[index].quantity = String(available - used);
  closeOut();
  renderVaccine();
}