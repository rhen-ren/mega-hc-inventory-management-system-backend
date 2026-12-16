host = "/"
// const suppliers = [
//   {
//     supplier_id: "001",
//     business_name: "abc supplies inc.",
//     business_address: "67 Sgt. Esguerra, Diliman, Quezon City",
//     business_email: "abcsupplies@gmail.com",
//     business_contact_number: "09876543210",
//     representative_first_name: "Juan",
//     representative_second_name: "Two",
//     representative_last_name: "Cruz",
//     representative_suffix: "none",
//     representative_email: "juandelacruz@email.com",
//     representative_contact_number: "09123456789",
//     brand_name: "biogesic",
//     status: "active",
//   },
//   {
//     supplier_id: "002",
//     business_name: "10pmNaYearnNa.",
//     business_address: "Bahay",
//     business_email: "abc supplies inc.",
//     business_contact_number: "09638288290",
//     representative_first_name: "Bill",
//     representative_second_name: "",
//     representative_last_name: "Board",
//     representative_suffix: "II",
//     representative_email: "billboard@10pm.com",
//     representative_contact_number: "093546758235",
//     brand_name: "ritemed",
//     status: "active",
//   },
// ];


current_page = 1;
item_per_page = 50;
number_of_suppliers = 0;

// gets the suppliers in the database
async function get_suppliers(page, limit) {
  try {
    response = await fetch(`${host}suppliers/?page=${page}&limit=${limit}`,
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
  catch (error) {

  }
}

// used for page buttons
async function get_suppliers_count() {
  try {
    response = await fetch(`${host}suppliers/count`,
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

//render suppliers in the tables
async function renderSuppliers() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  const suppliers = await get_suppliers(current_page, item_per_page)

  for (let i = 0; i < suppliers.length; i++) {
    const s = suppliers[i];

    const name = s.representative_first_name + " " + s.representative_last_name;

    for(let supplier_brand = 0; supplier_brand < s.supplier_brands.length; supplier_brand++)
    {
      const sb = s.supplier_brands[supplier_brand];
      table.innerHTML += `
                <tr>
                    <td>${s.supplier_id}</td>
                    <td>${s.business_name}</td>
                    <td>${name}</td>
                    <td>${sb.brand?.brand_name??""}</td>
                    <td>
                        <a href="supplier-details.html?id=${s.supplier_id}&brand_name=${sb.brand?.brand_name ?? ""}&brand_id=${sb.brand?.brand_id ?? ""}">
                            DETAILS
                        </a>
                    </td>
                    <td>
                        <a href="#" onclick="deleteSupplier(${s.supplier_id})">
                            DELETE
                        </a>
                    </td>
                </tr>`;
    }

  }

  //creates the page buttons
  number_of_suppliers = await get_suppliers_count();

  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_suppliers / item_per_page);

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

  renderSuppliers();
}

// for deletion
async function deleteSupplier(supplier_id) {
  if (confirm("Are you sure?")) {
    const response = await delete_supplier(supplier_id);

    if (response.ok) {
      alert("Successfully deleted");
      renderSuppliers();
    }
    else {
      alert("Suppliers with existing brands cannot be deleted");
    }



  }

}

// updating a supplier detail
// same sa function sa supplier_create.js 
document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("supplier_edit_business_name_input")) {
    const select = document.getElementById("supplier_edit_brand_name_select");
    try {
      response = await fetch(`${host}brands/?page=1&limit=${Number.MAX_SAFE_INTEGER}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      const items = await response.json();

      const fragment = document.createDocumentFragment();
      items.forEach((item) => {
        const name = item?.brand_name;
        if (!name) return;

        fragment.append(new Option(name, item.brand_id));
      });

      select.append(fragment);

      loadCurrentSupplierDetails();
    } catch (error) {
      console.error("Failed to load brands:", error);
    }
  }
});
async function loadCurrentSupplierDetails() {

  document.getElementById("edit_supplier_id").textContent = new URLSearchParams(window.location.search).get("id");
  document.getElementById("supplier_edit_business_name_input").value = sessionStorage.getItem("current_business_name");
  document.getElementById("supplier_edit_business_address_input").value = sessionStorage.getItem("current_business_address");
  document.getElementById("supplier_edit_business_email_input").value = sessionStorage.getItem("current_business_email");
  document.getElementById("supplier_edit_business_contact_number_input").value = sessionStorage.getItem("current_business_contact_number");
  document.getElementById("supplier_edit_representative_first_name_input").value = sessionStorage.getItem("current_representative_first_name");
  document.getElementById("supplier_edit_representative_second_name_input").value = sessionStorage.getItem("current_representative_second_name");
  document.getElementById("supplier_edit_representative_last_name_input").value = sessionStorage.getItem("current_representative_last_name");
  document.getElementById("supplier_edit_representative_suffix_input").value = sessionStorage.getItem("current_representative_suffix");
  document.getElementById("supplier_edit_representative_email_input").value = sessionStorage.getItem("current_representative_email");
  document.getElementById("supplier_edit_representative_contact_number_input").value = sessionStorage.getItem("current_representative_contact_number");
  document.getElementById("supplier_edit_brand_name_select").value = sessionStorage.getItem("current_supplier_details_brand_name_select");
  document.getElementById("supplier_edit_status_select").value = sessionStorage.getItem("current_supplier_details_status_select");
  
}


async function showDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  const brand_name = new URLSearchParams(window.location.search).get("brand_name");
  const supplier = await get_supplier(id, brand_name);

  console.log(supplier);

  // const s = suppliers.find(function (item) {
  //   return item.supplier_id === id;
  // });

  // if (!s) {
  //   document.querySelector("h1").textContent = "SUPPLIER NOT FOUND";
  //   return;
  // }

  // for (const key in s) {
  //   const element = document.getElementById(key);
  //   if (element) {
  //     if (element.tagName === "INPUT" || element.tagName === "SELECT") {
  //       element.value = s[key];
  //     } else {
  //       element.textContent = s[key];
  //     }
  //   }
  // }

  // kapagod
  document.getElementById("detail_supplier_id").textContent = supplier.supplier_id,
  document.getElementById("business_name").textContent = supplier.business_name,
  document.getElementById("business_address").textContent = supplier.business_address,
  document.getElementById("business_email").textContent = supplier.business_email_address,
  document.getElementById("business_contact_number").textContent = supplier.business_contact_number,
  document.getElementById("representative_first_name").textContent = supplier.representative_first_name,
  document.getElementById("representative_second_name").textContent = supplier.representative_middle_name,
  document.getElementById("representative_last_name").textContent = supplier.representative_last_name,
  document.getElementById("representative_suffix").textContent = supplier.representative_suffix,
  document.getElementById("representative_email").textContent = supplier.representative_email_address,
  document.getElementById("representative_contact_number").textContent = supplier.representative_contact_number,
  document.getElementById("supplier_details_brand_name_select").textContent = supplier.supplier_brands[0].brand.brand_name;
  document.getElementById("supplier_details_status_select").textContent = supplier.supplier_brands[0].status;

  // lagay ko nalang sa sessionstorage
  // used for populating the inputs in edit
  sessionStorage.setItem("current_business_name", supplier.business_name);
  sessionStorage.setItem("current_business_address", supplier.business_address);
  sessionStorage.setItem("current_business_email", supplier.business_email_address);
  sessionStorage.setItem("current_representative_first_name", supplier.representative_first_name);
  sessionStorage.setItem("current_representative_second_name", supplier.representative_middle_name);
  sessionStorage.setItem("current_representative_last_name", supplier.representative_last_name);
  sessionStorage.setItem("current_business_contact_number", supplier.business_contact_number);
  sessionStorage.setItem("current_representative_suffix", supplier.representative_suffix);
  sessionStorage.setItem("current_representative_email", supplier.representative_email_address);
  sessionStorage.setItem("current_representative_contact_number", supplier.representative_contact_number);
  sessionStorage.setItem("current_supplier_details_brand_name_select", String(supplier.supplier_brands[0].brand.brand_id));
  sessionStorage.setItem("current_supplier_details_status_select", supplier.supplier_brands[0].status);


}

// updating supplier
async function updateSupplier() {

  const id = new URLSearchParams(window.location.search).get("id");
  const brand_id = new URLSearchParams(window.location.search).get("brand_id");
  const response = await update_supplier(id, brand_id);
  const supplier = await response.json()

  if (response.ok) {
    alert("Successfully Updated");
    backToDetails();
  }
  else {
    alert("Invalid Input");
  }


}

function goBack() {
  window.location.href = "suppliers.html";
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
    renderSuppliers();
  }
  if (document.getElementById("detail_supplier_id")) {
    showDetails();
  }
}

window.onload = init;

function createSupplier(){
    window.open("supplier-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  const brand_name = new URLSearchParams(window.location.search).get("brand_name");
  const brand_id = new URLSearchParams(window.location.search).get("brand_id");


  window.location.href = `supplier-edit.html?id=${id}&brand_name=${brand_name}&brand_id=${brand_id}`;
  
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  const brand_name = new URLSearchParams(window.location.search).get("brand_name");
  window.location.href = `supplier-details.html?id=${id}&brand_name=${brand_name}`;
}

function openSuppliers(){
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand(){
  window.open("../brand/brands.html", "_self");
}

function openUserManagement()
{
  window.open("../user/user.html", "_self");
}

function openMedicalConsumables() {
  window.open("../medc/medical-consumables.html", "_self")
}

function openHistory()
{
  window.open("../history/history.html", "_self")
}
function openNonMedicalConsumables() {
  window.open("../nonmedc/nonmedical-consumables.html", "_self")
}
