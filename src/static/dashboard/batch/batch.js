const batch = [
  {
    batch_id: "1",
    type: "Medicine",
    name: "biogesic",
    quantity: "500",
  },
  {
    batch_id: "2",
    type: "Medicine",
    name: "solmux",
    quantity: "300",
  },
  {
    batch_id: "3",
    type: "Vaccine",
    name: "comirnarty",
    quantity: "800",
  },
  {
    batch_id: "10",
    type: "Furniture",
    name: "Office Chair",
    quantity: "2",
  },
  {
    batch_id: "12",
    type: "Equipment",
    name: "Equipment 1",
    quantity: "2",
  },
];

let sortAsc = true;

function renderBatch() {
  const table = document.querySelector("table");
  while (table.rows.length > 1) {
    table.deleteRow(1);
  }
  const sorted = batch.slice().sort(function (a, b) {
    return (Number(a.batch_id) - Number(b.batch_id)) * (sortAsc ? 1 : -1);
  });
  for (let i = 0; i < sorted.length; i++) {
    const b = sorted[i];
    table.innerHTML += `
      <tr>
        <td>${b.batch_id}</td>
        <td>${b.type}</td>
        <td>${b.name}</td>
        <td>${b.quantity}</td>
        <td><a href="batch-details.html?id=${b.batch_id}">DETAILS</a></td>
      </tr>
    `;
  }
  document.querySelector(".sort-th").textContent = "BATCH ID " + (sortAsc ? "▲" : "▼");
}

function sortBatch() {
  sortAsc = !sortAsc;
  renderBatch();
}

function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function goBack(){
    window.open("../dashboard.html", "_self")
}
function openUserManagement() {
  window.open("../user/user.html", "_self");
}

function openInventoryReports() {
  window.open("inventoryreports.html", "_self");
}

function backtoBatch(){
    window.open("batch.html", "_self")
}

function openSearchBatch(){
    window.open("search-batch.html", "_self")
}

function openDashboard(){
    window.open("../dashboard.html", "_self");
}

function openHistory(){
    window.open("../../history/history.html", "_self")
}
window.onload = renderBatch;