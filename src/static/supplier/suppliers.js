const suppliers = [
  {
    supplier_id: "001",
    business_name: "abc supplies inc.",
    business_address: "67 Sgt. Esguerra, Diliman, Quezon City",
    business_email: "abcsupplies@gmail.com",
    business_contact_number: "09876543210",
    representative_first_name: "Juan",
    representative_second_name: "Two",
    representative_last_name: "Cruz",
    representative_suffix: "none",
    representative_email: "juandelacruz@email.com",
    representative_contact_number: "09123456789",
    brand_name: "biogesic",
    status: "active",
  },
  {
    supplier_id: "002",
    business_name: "10pmNaYearnNa.",
    business_address: "Bahay",
    business_email: "abc supplies inc.",
    business_contact_number: "09638288290",
    representative_first_name: "Bill",
    representative_second_name: "",
    representative_last_name: "Board",
    representative_suffix: "II",
    representative_email: "billboard@10pm.com",
    representative_contact_number: "093546758235",
    brand_name: "ritemed",
    status: "active",
  },
];

function renderSuppliers() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  for (let i = 0; i < suppliers.length; i++) {
    const s = suppliers[i];

    const name = s.representative_first_name + " " + s.representative_last_name;

    table.innerHTML += `
      <tr>
        <td>${s.supplier_id}</td>
        <td>${s.business_name}</td>
        <td>${name}</td>
        <td>${s.brand_name}</td>
        <td><a href="supplier-details.html?id=${s.supplier_id}">DETAILS</a></td>
        <td><a href="#" onclick="deleteSupplier(${i})">DELETE</a></td>
      </tr>
    `;
  }
}

function deleteSupplier(index) {
  suppliers.splice(index, 1);
  renderSuppliers();
}

function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  const s = suppliers.find(function (item) {
    return item.supplier_id === id;
  });

  if (!s) {
    document.querySelector("h1").textContent = "SUPPLIER NOT FOUND";
    return;
  }

  for (const key in s) {
    const element = document.getElementById(key);
    if (element) {
      if (element.tagName === "INPUT" || element.tagName === "SELECT") {
        element.value = s[key];
      } else {
        element.textContent = s[key];
      }
    }
  }
}

function goBack() {
  window.location.href = "suppliers.html";
}

function init() {
  if (document.querySelector("table")) {
    renderSuppliers();
  }
  if (document.getElementById("supplier_id")) {
    showDetails();
  }
}

window.onload = init;

function createSupplier(){
    window.open("supplier-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "supplier-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "supplier-details.html?id=" + id;
}

function openSuppliers(){
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand(){
  window.open("../brand/brands.html", "_self");
}