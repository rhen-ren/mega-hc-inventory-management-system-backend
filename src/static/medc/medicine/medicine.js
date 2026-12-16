// const medicine = [
//   {
//     batch_id: "1",
//     supplier_id: "1",
//     supplier: "ABC Supplies Inc.",
//     representative_name: "Juan Dela Cruz",
//     medicine_name: "biogesic",
//     dosage_strength: "500mg",
//     form: "Tablet",
//     quantity: "500",
//     expiration_date: "12-09-2027",
//   },
//   {
//     batch_id: "2",
//     supplier_id: "2",
//     supplier: "AAA Supplies Inc.",
//     representative_name: "Lee Ji Eun",
//     medicine_name: "solmux",
//     dosage_strength: "500mg",
//     form: "Capsule",
//     quantity: "300",
//     expiration_date: "02-27-2029",
//   },
// ];

// para sa paging
current_page = 1;
item_per_page = 50;
number_of_medicines = 0;


host = "/";

// used by the buttons HUHU dapat ginawa ko nalang global function or smth
async function get_medicines_count() {
  try {
    response = await fetch(`${host}medicines/count`,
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

// get medicines from the database
async function get_medicines(page, limit) {
  response = await fetch(`${host}medicines/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const u = await response.json();

  return u;
}

// renders the medicine sa main rawrr
async function renderMedicine() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const m = await get_medicines(current_page, item_per_page);
  sessionStorage.setItem("current_medicines", JSON.stringify(m));


  for (let i = 0; i < m.length; i++) {

    table.innerHTML += `
      <tr>
        <td>${m[i].batch_id}</td>
        <td>${m[i].medicine.medicine_name}</td>
        <td>${m[i].medicine.dosage_strength}</td>
        <td>${m[i].medicine.form}</td>
        <td>${m[i].quantity}</td>
        <td>${m[i].expiration_date}</td>
        <td><a href="#" onclick="openOut(${m[i].batch_id})">OUT</a></td>
        <td><a href="medicine-details.html?id=${m[i].batch_id}">DETAILS</a></td>
      </tr>
    `;
  }

  //creates the page buttons
  number_of_medicines = await get_medicines_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_medicines / item_per_page);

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

function deleteMedicine(index) {
  medicine.splice(index, 1);
  renderMedicine();
}

// shows details of one medicine
async function showDetails() {
  const batch_id = new URLSearchParams(window.location.search).get("id");

  // const m = medicine.find(function (item) {
  //   return item.batch_id === id;
  // });

  response = await fetch(`${host}medicines/${batch_id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const m = await response.json();
  // store this med in session
  sessionStorage.setItem("current_medicine", JSON.stringify(m));



  // di gagana sa format ng json response
  // if (!m) {
  //   document.querySelector("h1").textContent = "MEDICINE NOT FOUND";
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
  document.getElementById("medicine_name").textContent = m.medicine.medicine_name;
  document.getElementById("dosage_strength").textContent = m.medicine.dosage_strength;
  document.getElementById("form").textContent = m.medicine.form;
  document.getElementById("quantity").textContent = m.quantity;
  document.getElementById("expiration_date").textContent = m.expiration_date;
}

function goBack() {
  window.location.href = "medicine.html";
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

// medicines out
async function openOut(index) {
  response = await fetch(`${host}medicines/${index}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const m = await response.json();
  // add current_medicine to session
  sessionStorage.setItem("current_medicine", JSON.stringify(m));

  const outGui = document.createElement("div");
  outGui.className = "out-gui-bg";
  outGui.id = "outGui";
  outGui.innerHTML = `
    <div class="out-gui-box">
      <h3>MEDICINE - OUT</h3>
      <p>${m.medicine.medicine_name} (Batch ${m.batch_id})</p>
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

async function confirmOut(index) {
  const batch_id = JSON.parse(sessionStorage.getItem("current_medicine")).batch_id;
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

  // medicine[index].quantity = String(available - used);
  response = await fetch(`${host}medicines/${batch_id}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        quantity_out: used,
        medicine: {
          user_id: sessionStorage.getItem("user_id")
        }

      })
    }
  );

  if(response.ok)
  {
    alert("OUT Successful");
  }


  closeOut();
  renderMedicine();
}