// const medsupplies = [
//   {
//     batch_id: "5",
//     supplier_id: "1",
//     supplier: "ABC Supplies Inc.",
//     representative_name: "Juan Dela Cruz",
//     medical_supplies_name: "100pc Surgical Mask",
//     quantity: "4",
//     description: "This is a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"

//   },
//   {
//     batch_id: "6",
//     supplier_id: "2",
//     supplier: "AAA Supplies Inc.",
//     representative_name: "Lee Ji Eun",
//     medical_supplies_name: " 20pc N95 Mask",
//     quantity: "8",
//     description: "This is also a text HAHAHAHAHAHAH AHAHAHHAHAHAHAHHAHAAH"
//   },
// ];

// para sa paging
current_page = 1;
item_per_page = 50;
number_of_medical_supplies = 0;


host = "/";

async function get_medical_supplies_count() {
  try {
    response = await fetch(`${host}medical_supplies/count`,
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

async function get_medical_supplies(page, limit) {
  response = await fetch(`${host}medical_supplies/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const u = await response.json();

  return u;
}

async function renderMedSupplies() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const m = await get_medical_supplies(current_page, item_per_page);
  sessionStorage.setItem("current_medical_supplies", JSON.stringify(m));

  for (let i = 0; i < m.length; i++) {

    table.innerHTML += `
      <tr>
        <td>${m[i].batch_id}</td>
        <td>${m[i].medical_supplies.item_name}</td>
        <td>${m[i].quantity}</td>
        <td>${m[i].medical_supplies.unit}</td>
        <td>${m[i].expiration_date}</td>
        <td><a href="#" onclick="openOut(${m[i].batch_id})">OUT</a></td>
        <td><a href="medsupply-details.html?id=${m[i].batch_id}">DETAILS</a></td>
      </tr>
    `;
  }

  //creates the page buttons
  number_of_medical_supplies = await get_medical_supplies_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_medical_supplies / item_per_page);

  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
        <button id="medical_supplies_page_id: ${i}" class="${i === current_page ? 'active' : ''}" ${i === current_page ? 'disabled' : ''} onclick="change_page(${i})">${i}</button>
    `;
  }
}

function deleteMedSupplies(index) {
  medsupplies.splice(index, 1);
  renderMedicine();
}

async function showDetails() {
  const batch_id = new URLSearchParams(window.location.search).get("id");

  // const m = medsupplies.find(function (item) {
  //   return item.batch_id === id;
  // });

  response = await fetch(`${host}medical_supplies/${batch_id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const m = await response.json();
  // store this med in session
  sessionStorage.setItem("current_medical_supplies", JSON.stringify(m));
  // if (!m) {
  //   document.querySelector("h1").textContent = "MEDICAL SUPPLIES NOT FOUND";
  //   return;
  // }

  // for (const key in m) {
  //   const element = document.getElementById(key);
  //   if (element) {
  //     if (element.tagName === "INPUT" || element.tagName === "SELECT") {
  //       element.value = m[key];
  //     } else {
  //       element.textContent = m[key];
  //     }
  //   }
  // }

  document.getElementById("batch_id").textContent = m.batch_id;
  document.getElementById("supplier_name").textContent = m.supplier;
  document.getElementById("quantity").textContent = m.quantity;
  document.getElementById("expiration_date").textContent = m.expiration_date;
  document.getElementById("medical_supplies_name").textContent = m.medical_supplies.item_name;
  document.getElementById("unit").textContent = m.medical_supplies.unit;
  document.getElementById("description").textContent = m.medical_supplies.description;

}

function goBack() {
  window.location.href = "medicalsupplies.html";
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
  response = await fetch(`${host}medical_supplies/${index}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const m = await response.json();
  // add current_medicine to session
  sessionStorage.setItem("current_medical_supplies", JSON.stringify(m));

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>MEDICAL SUPPLIES - OUT</h3>
      <p>${m.medical_supplies.item_name} (Batch ${m.batch_id})</p>
      <p>Available Units: ${m.medical_supplies.unit}</p>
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

async function confirmOut(index) {
  const current_medical_supplies = JSON.parse(sessionStorage.getItem("current_medical_supplies"));
  const used = Number(document.getElementById("outQuantity").value);
  const available = current_medical_supplies.medical_supplies.unit;

  if (!Number.isInteger(used) || used < 1) {
    document.getElementById("outError").textContent = "Enter a whole number of at least 1.";
    return;
  }
  if (used > available) {
    document.getElementById("outError").textContent = "Cannot be more than the available quantity.";
    return;
  }

  // medicine[index].quantity = String(available - used);
  response = await fetch(`${host}medical_supplies/${current_medical_supplies.batch_id}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        quantity_out: used,
        medical_supplies: {
          user_id: sessionStorage.getItem("user_id")
        }

      })
    }
  );

  if (response.ok) {
    alert("OUT Successful");
  }

  closeOut();
  renderMedSupplies();
}