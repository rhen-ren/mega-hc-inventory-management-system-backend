const historyLog = [
  {
    history_id: "1",
    batch_id: "1",
    in_or_out: "In",
    type: "medicine",
    name: "Solmux",
    quantity: "5",
    timestamp: "2026-12-13 21:30:15",
  },
];

function renderHistory() {
  const table = document.querySelector("table");
  while (table.rows.length > 1) {
    table.deleteRow(1);
  }
  for (let i = 0; i < historyLog.length; i++) {
    const h = historyLog[i];
    table.innerHTML += `
      <tr>
        <td>${h.history_id}</td>
        <td>${h.batch_id}</td>
        <td>${h.in_or_out}</td>
        <td>${h.type}</td>
        <td>${h.name}</td>
        <td>${h.quantity}</td>
        <td>${h.timestamp}</td>
        <td><a href="#" onclick="revertHistory(${i})">REVERT</a></td>
      </tr>
    `;
  }
}


function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openUserManagement() {
  window.open("../user/user.html", "_self");
}

function openDashboard() {
  window.open("../dashboard/dashboard.html", "_self");
}



window.onload = renderHistory;

function revertHistory(index) {
  const h = historyLog[index];
  if (!confirm("Are you sure you want to revert?\n" + h.in_or_out + " - " + h.name + " (" + h.type + ", Batch " + h.batch_id + ", Qty " + h.quantity + ")")) {
    return;
  }
  historyLog.splice(index, 1);
  alert("Record reverted.");
  renderHistory();
}