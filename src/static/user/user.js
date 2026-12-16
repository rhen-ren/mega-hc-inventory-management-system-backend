// const user = [
//   {
//     user_id: "1",
//     employee_number: "1616",
//     role_id: "1",
//     role: "Super Admin",
//     first_name: "Bae",
//     middle_name: "",
//     last_name: "Suzy",
//     suffix: "",
//     birthdate: "10-10-1994",
//     email_address: "baesuzy@email.com",
//     phone_number: "09123456789",
//     hashed_password: "********"
//   },
//   {
//     user_id: "2",
//     employee_number: "6767",
//     role_id: "2",
//     role: "Inventory Personnel",
//     first_name: "John",
//     middle_name: "Doon",
//     last_name: "Doe",
//     suffix: "III",
//     birthdate: "",
//     email_address: "juandelacruz@email.com",
//     phone_number: "09123456789",
//     hashed_password: "********"
//   },
// ];

// para sa paging
current_page = 1;
item_per_page = 50;
number_of_users = 0;

// used for page buttons
// num ng user / item_per_page = number of buttons; oh my god ang talino ko!!!
async function get_users_count() {
  try {
    response = await fetch(`${host}users/count`,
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

async function get_users(page, limit)
{
  // get users from the database
  response = await fetch(`${host}users/?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const u = await response.json();

  return u;
}

const host = "/";
async function renderUser() {
  const table = document.querySelector("table");

  while (table.rows.length > 1) {
    table.deleteRow(1);
  }

  // get users from the database
  // response = await fetch(`${host}users/`, {
  //   method: "GET",
  //   credentials: "include",
  //   headers: {
  //     "Content-Type": "application/json"
  //   },
  // });

  const u = await get_users(current_page, item_per_page);
  // store natin lahat ng users sa session
  sessionStorage.setItem("current_user", JSON.stringify(u));


  for (let i = 0; i < u.length; i++) {

    let name = u[i].first_name + " " + u[i].last_name;
    if (u[i].suffix !== "" && u[i].suffix !== "none") {
      name += " " + u[i].suffix;
    }

    table.innerHTML += `
      <tr>
        <td>${u[i].user_id}</td>
        <td>${u[i].employee_number}</td>
        <td>${name}</td>
        <td>${u[i].email_address}</td>
        <td>${u[i].role.role}</td>
        <td><a href="#" onclick="openRole(${i})">EDIT ROLE</a></td>
        <td><a href="user-details.html?id=${u[i].user_id}">DETAILS</a></td>
      </tr>
    `;
  }

  //creates the page buttons
  number_of_users = await get_users_count();
  const pages = document.getElementById("pages");

  const total_pages = Math.ceil(number_of_users / item_per_page);

  pages.innerHTML = "";

  for (let i = 1; i <= total_pages; i++) {
    pages.innerHTML += `
        <button id="user_page_id: ${i}" class="${i === current_page ? 'active' : ''}" ${i === current_page ? 'disabled' : ''} onclick="change_page(${i})">${i}</button>
    `;
  }
}
// changing pages
function change_page(page) {

  current_page = page;

  renderUser();
}

// change roles
function openRole(index) {
  const users = JSON.parse(sessionStorage.getItem("current_user"));
  const user = users[index];

  document.querySelector(".role-gui-name").textContent =
    user.first_name + " " + user.last_name + " (Employee No. " + user.employee_number + ")";
  document.querySelector(".role-gui-current").textContent =
    "Current role: " + user.role.role;

  document.querySelector(".role-gui-select").value = user.role_id;

  document.querySelector(".role-gui-save").onclick = function () {
    saveRole(index);
  };

  document.querySelector(".role-gui-bg").style.display = "flex";
}

function closeRole() {
  document.querySelector(".role-gui-bg").style.display = "none";
}
// save role to db
async function saveRole(index) {
  const select = document.querySelector(".role-gui-select");
  const user = JSON.parse(sessionStorage.getItem("current_user"))[index];


  const response = await fetch(`${host}users/${user.user_id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      first_name: user.first_name,
      middle_name: user.middle_name,
      last_name: user.last_name,
      suffix: user.suffix,
      birthdate: user.birthdate,
      phone_number: user.phone_number,
      email_address: user.email_address,
      role_id: select.value

    })
  });

  if (response.ok) {
    alert("Role changed successfully.");
    closeRole();
    renderUser();

  }
  if (!response.ok) {
    alert("Invalid Input");
  }



}

// shows details
async function showDetails() {
  const user_id = new URLSearchParams(window.location.search).get("id");

  response = await fetch(`${host}users/${user_id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  const user = await response.json();
  // store this medicine in session
  sessionStorage.setItem("current_user", JSON.stringify(user));

  if (!user) {
    document.querySelector("h1").textContent = "USER NOT FOUND";
    return;
  }

  // ayaw gumana nito HUHU
  // for (const key in user) {
  //   const element = document.getElementById(key);
  //   if (element) {
  //     if (
  //       element.tagName === "INPUT" ||
  //       element.tagName === "SELECT" ||
  //       element.tagName === "TEXTAREA"
  //     ) {
  //       element.value = user[key];
  //     } else {
  //       element.textContent = user[key];
  //     }
  //   }
  // }
  document.getElementById("user_id").textContent = user.user_id;
  document.getElementById("first_name").textContent = user.first_name;
  document.getElementById("middle_name").textContent = user.middle_name;
  document.getElementById("last_name").textContent = user.last_name;
  document.getElementById("suffix").textContent = user.suffix;
  document.getElementById("birthdate").textContent = user.birthdate;
  document.getElementById("email_address").textContent = user.email_address;
  document.getElementById("phone_number").textContent = user.phone_number;
  document.getElementById("employee_number").textContent = user.employee_number;
  document.getElementById("role").textContent = user.role.role;

}

function goBack() {
  window.location.href = "user.html";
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
    renderUser();
  }
  if (document.getElementById("user_id")) {
    showDetails();
  }
}

window.onload = init;

function createUser() {
  window.open("user-create.html", "_self");
}

function toEdit() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "user-edit.html?id=" + id;
}

function backToDetails() {
  const id = new URLSearchParams(window.location.search).get("id");
  window.location.href = "user-details.html?id=" + id;
}

function openSuppliers() {
  window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
  window.open("../brand/brands.html", "_self");
}

function openMedicalConsumables() {
  window.open("../medc/medical-consumables.html", "_self")
}

function openNonMedicalConsumables()
{
  window.open("../nonmedc/nonmedical-consumables.html", "_self")
}

function openHistory() {
  window.open("../history/history.html", "_self")
}

// password reset ui
async function openResetPassword() {
  const user_id = new URLSearchParams(window.location.search).get("id");
  const u = JSON.parse(sessionStorage.getItem("current_user"));

  document.querySelector(".role-gui-name").textContent =
    u.first_name + " " + u.last_name + " (Employee No. " + u.employee_number + ")";

  document.querySelector(".role-gui-new").value = "";
  document.querySelector(".role-gui-retype").value = "";
  document.querySelector(".role-gui-error").textContent = "";

  document.querySelector(".role-gui-bg").style.display = "flex";

}

function closePassword() {
  document.querySelector(".role-gui-bg").style.display = "none";
}

// save password to db
async function savePassword() {
  const u = JSON.parse(sessionStorage.getItem("current_user"));
  const newPassword = document.querySelector(".role-gui-new").value;
  const retype = document.querySelector(".role-gui-retype").value;
  const error = document.querySelector(".role-gui-error");

  if (newPassword === "") {
    error.textContent = "Enter a new password.";
    return;
  }
  if (newPassword !== retype) {
    error.textContent = "The passwords do not match.";
    return;
  }

  response = await fetch(`${host}users/${u.user_id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      first_name: u.first_name,
      middle_name: u.middle_name,
      last_name: u.last_name,
      suffix: u.suffix,
      birthdate: u.birthdate,
      phone_number: u.phone_number,
      email_address: u.email_address,
      password: newPassword

    })
  });

  if (response.ok) {
    alert("Password changed successfully.");
    closePassword();

  }
  if (!response.ok) {
    alert("Invalid Input");
  }

}

function openUserManagement(){
    window.open("user.html", "_self")
}