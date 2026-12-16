// const historyLog = [
//   {
//     history_id: "1",
//     batch_id: "1",
//     in_or_out: "In",
//     type: "medicine",
//     name: "Solmux",
//     quantity: "5",
//     timestamp: "2026-12-13 21:30:15",
//   },
// ];

// para sa paging
current_page = 1;
item_per_page = 50;
number_of_history= 0;


host = "/";

async function get_histories(page, limit) {
  response = await fetch(`${host}histories/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const u = await response.json();

  return u;
}

async function renderHistory() {

  const container = document.getElementById("history_table");

  container.scrollTop = container.scrollHeight;

  const firstName = sessionStorage.getItem("user_first_name") ?? "";
  const userRole = sessionStorage.getItem("user_role") ?? "";

  for (const el of document.getElementsByClassName("account-name")) {
    el.textContent = firstName;
  }

  for (const el of document.getElementsByClassName("role-info")) {
    el.textContent = userRole;
  }

  const table = document.querySelector("table");
  // while (table.rows.length > 1) {
  //   table.deleteRow(1);
  // }

  const h = await get_histories(current_page, item_per_page);


  // for (let i = 0; i < h.length; i++) {
  //   let button;
  //   if(h[i].medical_consumable.medical_supplies)
  //   {
  //     if(h[i].in_or_out == "Out")
  //     {
  //       button = `<td><a href="#" onclick="revertHistory(${h[i].history_id})">REVERT</a></td>`
  //     }
  //     table.innerHTML += `
  //     <tr>
  //       <td>${h[i].history_id}</td>
  //       <td>${h[i].batch_id}</td>
  //       <td>${h[i].in_or_out}</td>
  //       <td>${h[i].medical_consumable.type}</td>
  //       <td>${h[i].medical_consumable.medical_supplies.item_name}</td>
  //       <td>${h[i].quantity}</td>
  //       <td>${h[i].time_stamp}</td>
  //       ${button}
  //     </tr>
  //   `;
  //   }
  //   if (h[i].medical_consumable.medicine) {
  //     if (h[i].in_or_out == "Out") {
  //       button = `<td><a href="#" onclick="revertHistory(${h[i].batch_id})">REVERT</a></td>`
  //     }
  //     table.innerHTML += `
  //     <tr>
  //       <td>${h[i].history_id}</td>
  //       <td>${h[i].batch_id}</td>
  //       <td>${h[i].in_or_out}</td>
  //       <td>${h[i].medical_consumable.type}</td>
  //       <td>${h[i].medical_consumable.medicine.medicine_name}</td>
  //       <td>${h[i].quantity}</td>
  //       <td>${h[i].time_stamp}</td>
  //       ${button}
  //     </tr>
  //   `;
  //   }
  //   if (h[i].medical_consumable.vaccine) {
  //     if (h[i].in_or_out == "Out") {
  //       button = '<td><a href="#" onclick="revertHistory(${h[i].batch_id})">REVERT</a></td>'
  //     }
  //     table.innerHTML += `
  //     <tr>
  //       <td>${h[i].history_id}</td>
  //       <td>${h[i].batch_id}</td>
  //       <td>${h[i].in_or_out}</td>
  //       <td>${h[i].medical_consumable.type}</td>
  //       <td>${h[i].medical_consumable.vaccine.vaccine_name}</td>
  //       <td>${h[i].quantity}</td>
  //       <td>${h[i].time_stamp}</td>
  //       ${button}
  //     </tr>
  //   `;
  //   }

  // }
  // Find the latest history record for each batch
  let latestHistory = new Map();

  for (let i = 0; i < h.length; i++) {
    let batch_id = h[i].batch_id;

    if (
      !latestHistory.has(batch_id) ||
      h[i].history_id > latestHistory.get(batch_id).history_id
    ) {
      latestHistory.set(batch_id, h[i]);
    }
  }

  // Render history
  for (let i = 0; i < h.length; i++) {
    let item_name = '';
    let button = '';

    if (h[i].medical_consumable.medical_supplies) {
      item_name = h[i].medical_consumable.medical_supplies.item_name;
    }
    else if (h[i].medical_consumable.medicine) {
      item_name = h[i].medical_consumable.medicine.medicine_name;
    }
    else if (h[i].medical_consumable.vaccine) {
      item_name = h[i].medical_consumable.vaccine.vaccine_name;
    }

    // Only allow reverting the latest Out transaction
    if (
      h[i].in_or_out == "Out" &&
      latestHistory.get(h[i].batch_id).history_id == h[i].history_id
    ) {
      button = `<td><a href="#" onclick="revertHistory(${h[i].batch_id})">REVERT</a></td>`;
    }

    table.innerHTML += `
        <tr>
            <td>${h[i].history_id}</td>
            <td>${h[i].batch_id}</td>
            <td>${h[i].in_or_out}</td>
            <td>${h[i].medical_consumable.type}</td>
            <td>${item_name}</td>
            <td>${h[i].quantity}</td>
            <td>${h[i].time_stamp}</td>
            <td>${button ? button.replace('<td>', '').replace('</td>', '') : ''}</td>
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

function openMedicalConsumables() {
  window.open("../medc/medical-consumables.html", "_self")
}

function openNonMedicalConsumables() {
  window.open("../nonmedc/nonmedical-consumables.html", "_self")
}



window.onload = renderHistory;

async function revertHistory(index) {
  current_user = sessionStorage.getItem("user_id")
  response = await fetch(`${host}histories/${index}/${current_user}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const u = await response.json();


  if(response.ok)
  {
    alert("Revert Successful")
    renderHistory();
  }
  else
  {
    alert("Only The Same User Can Revert A Transaction")
  }

}