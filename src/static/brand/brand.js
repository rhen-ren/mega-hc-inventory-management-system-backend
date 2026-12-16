// const brands = [
//   {
//     brand_id: "1",
//     brand_name: "Biogesic",
//     manufacturer_name: "Unilab" 
//   },
//   {
//     brand_id: "2",
//     brand_name: "Sa-cee",
//     manufacturer_name: "Philmed Laboratories Inc."
//   },
//   {
//     brand_id: "3",
//     brand_name: "Suref",
//     manufacturer_name: "Philmed Laboratories Inc."
//   }
// ];

host = "/";
current_page = 1;
item_per_page = 50;
number_of_brands = 0;

// gets the brands in the database
async function get_brands(page, limit) {
  try {
    response = await fetch(`${host}brands/?page=${page}&limit=${limit}`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    data = await response.json();
    console.log(data);
    return data;


  }
  catch (error) {

  }
}

// used for page buttons
// need malaman number ng brands
async function get_brands_count() {
  try {
    response = await fetch(`${host}brands/count`,
      {
        method: "GET",
        credentials: "include",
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

// renders the brands
async function renderBrands() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }



  //gets the brands in the db
  const b = await get_brands(current_page, item_per_page);

  for (let i = 0; i < b.length; i++) {

    const brand = b[i];
    table.innerHTML += `
      <tr>
        <td>${brand.brand_id}</td>
        <td>${brand.brand_name}</td>
        <td>${brand.manufacturer?.manufacturer ?? "N/A"}</td>
        <td><a href="brands-details.html?id=${brand.brand_id}&manufacturer_id=${brand.manufacturer.manufacturer_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteBrand(${brand.brand_id})">DELETE</a></td>
      </tr>
    `;
  }

  //creates the page buttons
  number_of_brands = await get_brands_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_brands / item_per_page);

  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
        <button id="brand_page_id: ${i}" class="${i === current_page ? 'active' : ''}" ${i === current_page ? 'disabled' : ''} onclick="change_page(${i})">${i}</button>
    `;
  }
}

// changing pages
function change_page(page) {

  current_page = page;

  renderBrands();
}

async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const brand = await get_brand(id);

  // const b = brands.find(function (item) {
  //   return item.brand_id === id;
  // });

  // if (!b) {
  //   document.querySelector("h1").textContent = "BRAND NOT FOUND";
  //   return;
  // }

  // for (const key in b) {
  //   const element = document.getElementById(key);
  //   if (element) {
  //     if (element.tagName === "INPUT" || element.tagName === "SELECT") {
  //       element.value = b[key];
  //     } else {
  //       element.textContent = b[key];
  //     }
  //   }
  // }

  document.getElementById("detail_brand_id").textContent = brand.brand_id;
  document.getElementById("detail_brand_name").textContent = brand.brand_name;
  document.getElementById("detail_manufacture_name").textContent = brand.manufacturer.manufacturer;

}

// updating a brands detail
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("edit_brand_name_input")) {
    loadCurrentBrandDetails()
  }
});
async function loadCurrentBrandDetails() {

  const select = document.getElementById("edit_manufacture_name_input");

  // basta its for the selection
  try {
    const items = await get_all_manufacturers(1, Number.MAX_SAFE_INTEGER);
    if (!Array.isArray(items)) {
      console.warn("Expected an array from get_all_manufacturers(), got:", items);
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      const name = item?.manufacturer;
      if (!name) return;

      fragment.append(new Option(name, item.manufacturer_id));
    });

    select.append(fragment);
  } catch (error) {
    console.error("Failed to load manufacturers:", error);
  }


  document.getElementById("edit_brand_id_input").value = new URLSearchParams(window.location.search).get("id");
  document.getElementById("edit_brand_name_input").value = new URLSearchParams(window.location.search).get("brand_name");

  if (select) {
    select.value = new URLSearchParams(window.location.search).get("manufacturer_id");
  }
}
async function updateBrand() {

  const id = new URLSearchParams(window.location.search).get("id");
  const brand_name = document.getElementById("edit_brand_name_input").value;
  const select = document.getElementById("edit_manufacture_name_input");

  if (!select || !select.value) {
    alert("Please select a manufacturer.");
    return;
  }

  const manufacturer_id = Number(select.value);
 
  const response = await update_brand(id, brand_name, manufacturer_id);
  const brand = await response.json()

  

  if (response.ok) {
    alert("Successfully Updated");
    backToDetails();
  }
  else {
    alert("Invalid Input");
  }


}

// deletion of brand
async function deleteBrand(brand_id) {
  if (confirm("Are you sure?")) {
    const response = await delete_brand(brand_id);

    if (response.ok) {
      alert("Successfully deleted");
      renderBrands();
    }
    // TODO: wont delete brands if connected to supplier
    else
    {
      alert("Brands with existing suppliers cannot be deleted");
    }


  }

}

function goBack() {
  window.location.href = "brands.html";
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
    renderBrands();
  }
  if (document.getElementById("detail_brand_id")) {
    showDetails();
  }
}

window.onload = init;

function createBrand(){
    window.open("brands-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  const brand = document.getElementById("detail_brand_name").textContent;
  const manufacturer_id = new URLSearchParams(window.location.search).get("manufacturer_id");
  window.location.href = `brands-edit.html?id=${id}&brand_name=${brand}&manufacturer_id=${manufacturer_id}`;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "brands-details.html?id=" + id;
}

function manufacturers(){
  window.open("manufacturers.html", "_self")
}
function openSuppliers(){
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand(){
  window.open("../brand/brands.html", "_self");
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
