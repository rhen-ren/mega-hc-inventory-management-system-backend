const brands = [
  {
    brand_id: "1",
    brand_name: "Biogesic",
    manufacturer_name: "Unilab" 
  },
  {
    brand_id: "2",
    brand_name: "Sa-cee",
    manufacturer_name: "Philmed Laboratories Inc."
  },
  {
    brand_id: "3",
    brand_name: "Suref",
    manufacturer_name: "Philmed Laboratories Inc."
  }
];

host = "/";

function renderBrands() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < brands.length; i++) {
    const b = brands[i];

    table.innerHTML += `
      <tr>
        <td>${b.brand_id}</td>
        <td>${b.brand_name}</td>
        <td>${b.manufacturer_name}</td>
        <td><a href="brands-details.html?id=${b.brand_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteBrand(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const b = brands.find(function (item) {
    return item.brand_id === id;
  });

  if (!b) {
    document.querySelector("h1").textContent = "BRAND NOT FOUND";
    return;
  }

  for (const key in b) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = b[key];
      } else {
        element.textContent = b[key];
      }
    }
  }
}

function goBack() {
  window.location.href = "brands.html";
}

function init() {
  if (document.querySelector("table")) {
    renderBrands();
  }
  if (document.getElementById("brand_id")) {
    showDetails();
  }
}

window.onload = init;

function createBrand(){
    window.open("brands-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "brands-edit.html?id=" + id;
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