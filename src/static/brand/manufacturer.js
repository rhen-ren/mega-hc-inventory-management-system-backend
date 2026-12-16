// const manufacturers = [
//   {
//     manufacturer_id: "1",
//     manufacturer_name: "Unilab"
//   },
//   {
//     manufacturer_id: "2",
//     manufacturer_name: "PhilMed Laboratories Inc."
//   },
  
// ];

// for paging
// ang hiraaaaaaaaaaaap
current_page = 1;
item_per_page = 50;
number_of_manufacturers = 0;
// host = "http://localhost:8000/";
host = "/";

// gets the manufacturers in the database
async function get_manufacturers(page, limit)
{
  try{
    response = await fetch(`${host}manufacturers/?page=${page}&limit=${limit}`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    data = await response.json();
    return data;
  }
  catch(error)
  {
    
  }
}

// used for page buttons
// need malaman number ng manufacuters
async function get_manufacturers_count()
{
  try {
    response = await fetch(`${host}manufacturers/count`,
      {
        method: "GET",
        // credentials: "include",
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

async function renderManufacturers() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  // calls the server
  // returns nya yung mga manufacturers
  manufacturers = await get_manufacturers(current_page, item_per_page);

  for (let i = 0; i < manufacturers.length; i++) {
    const m = manufacturers[i];

    table.innerHTML += `
      <tr>
        <td>${m.manufacturer_id}</td>
        <td>${m.manufacturer}</td>
        <td><a href="manufacturer-details.html?id=${m.manufacturer_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteManufacturer(${m.manufacturer_id})">DELETE</a></td>
      </tr>
    `;
  }

  //creates the page buttons
  number_of_manufacturers = await get_manufacturers_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_manufacturers / item_per_page);

  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
        <button id="manufacuter_page_id: ${i}" class="${i === current_page ? 'active' : ''}" ${i === current_page ? 'disabled' : ''} onclick="change_page(${i})">${i}</button>
    `;
  }
}

// changing pages
function change_page(page)
{

  current_page = page;

  renderManufacturers();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const m = await get_manufacturer(id);

  //palitan ko ng mas simple
  // if (!m) {
  //   document.querySelector("h1").textContent = "MANUFACTURER NOT FOUND";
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
  document.getElementById("detail_manufacturer_id").textContent = m.manufacturer_id;
  document.getElementById("detail_manufacturer_name").textContent = m.manufacturer;
}

// updating a manufacturer detail
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("edit_manufacturer_name_input"))
  {
    loadCurrentManufacturerDetails()
  }
});
function loadCurrentManufacturerDetails()
{
  document.getElementById("edit_manufacturer_id_input").value = new URLSearchParams(window.location.search).get("id");
  document.getElementById("edit_manufacturer_name_input").value = new URLSearchParams(window.location.search).get("manufacturer_name");
}
async function updateManufacturer()
{

  const id = new URLSearchParams(window.location.search).get("id");
  manufacturer_name = document.getElementById("edit_manufacturer_name_input").value;
  const response = await update_manufacturer(id, manufacturer_name);
  const manufacturer = await response.json()

  if(response.ok){
    alert("Successfully Updated");
    backToDetails();
  }
  else{
    alert("Invalid Input");
  }


}

// deletion of manufacturer
// if may brands yung manufacturer, it wont delete
async function deleteManufacturer(manufacturer_id)
{
  if(confirm("Are you sure?"))
  {
    const response = await delete_manufacturer(manufacturer_id);

    if(response.ok)
    {
      alert("Successfully deleted");
      renderManufacturers();
    }
    else{
      alert("Manufacturers with existing brands cannot be deleted");
    }



  }

}

function goBack() {
  window.location.href = "manufacturers.html";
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
    renderManufacturers();
  }
  if (document.getElementById("detail_manufacturer_id")) {
    showDetails();
  }
}

window.onload = init;

function createManufacturer(){
    window.open("manufacturer-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  const manufacturer_name = document.getElementById("detail_manufacturer_name").textContent;
  window.location.href = `manufacturer-edit.html?id=${id}&manufacturer_name=${manufacturer_name}`;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "manufacturer-details.html?id=" + id;
}

function brands(){
  window.open("brands.html", "_self")
}

function openSuppliers(){
  window.open("../supplier/suppliers.html", "_self");
}

function openUserManagement() {
  window.open("../user/user.html", "_self");
}

function openMedicalConsumables() {
  window.open("../medc/medical-consumables.html", "_self")
}

function openHistory() {
  window.open("../history/history.html", "_self")
}

function openNonMedicalConsumables() {
  window.open("../nonmedc/nonmedical-consumables.html", "_self")
}