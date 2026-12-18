host = "/";
function getRoleName(roleId) {
  if (roleId == "1") {
    return "Super Admin";
  } else if (roleId == "2") {
    return "Inventory Personnel";
  }
  return "Disabled Accounts";
}

async function showDetails() {

  // get user from the database
  user_id = sessionStorage.getItem("user_id");
  response = await fetch(`${host}users/${user_id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
  });

  u = await response.json();
  // store ko nalang mga data sa session para mabilis
  sessionStorage.setItem("current_user", JSON.stringify(u));

  document.getElementById("user_id").textContent = u.user_id;
  document.getElementById("employee_number").textContent = u.employee_number;
  document.getElementById("role").textContent = getRoleName(u.role_id);
  document.getElementById("first_name").textContent = u.first_name;
  document.getElementById("middle_name").textContent = u.middle_name;
  document.getElementById("last_name").textContent = u.last_name;
  document.getElementById("suffix").textContent = u.suffix;
  document.getElementById("birthdate").textContent = u.birthdate;
  document.getElementById("email_address").textContent = u.email_address;
  document.getElementById("phone_number").textContent = u.phone_number;
}

// di na need
// function toInputDate(text) {
//   if (text === "") {
//     return "";
//   }
//   const parts = text.split("-");
//   return parts[2] + "-" + parts[0] + "-" + parts[1];
// }

// function fromInputDate(text) {
//   if (text === "") {
//     return "";
//   }
//   const parts = text.split("-");
//   return parts[1] + "-" + parts[2] + "-" + parts[0];
// }

function showEdit() {

  u = JSON.parse(sessionStorage.getItem("current_user"));
  document.getElementById("user_id").textContent = u.user_id;
  document.getElementById("employee_number").value = u.employee_number;
  document.getElementById("role").value = getRoleName(u.role_id);
  document.getElementById("first_name").value = u.first_name;
  document.getElementById("middle_name").value = u.middle_name;
  document.getElementById("last_name").value = u.last_name;
  document.getElementById("suffix").value = u.suffix;
  document.getElementById("birthdate").value = u.birthdate;
  document.getElementById("email_address").value = u.email_address;
  document.getElementById("phone_number").value = u.phone_number;
}

async function saveProfile() {
  const error = document.querySelector(".edit-profile-error");

  const first = document.getElementById("first_name").value.trim();
  const last = document.getElementById("last_name").value.trim();
  const email = document.getElementById("email_address").value.trim();
  const phone = document.getElementById("phone_number").value.trim();

  if (first === "" || last === "") {
    error.textContent = "First name and last name are required.";
    return;
  }
  if (email.indexOf("@") === -1) {
    error.textContent = "Enter a valid email address.";
    return;
  }
  if (phone === "") {
    error.textContent = "Phone number is required.";
    return;
  }

  error.textContent = "";

  let u = JSON.parse(sessionStorage.getItem("current_user"));

  u.first_name = first;
  u.middle_name = document.getElementById("middle_name").value.trim();
  u.last_name = last;
  u.suffix = document.getElementById("suffix").value.trim();
  u.birthdate = document.getElementById("birthdate").value;
  u.email_address = email;
  u.phone_number = phone;


  // save to database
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
      email_address: u.email_address

    })
  });

  // updated current user in session
  sessionStorage.setItem("current_user", JSON.stringify(u));

  if (response.ok) {
    alert("Profile updated successfully.");
    current_user = JSON.parse(sessionStorage.getItem("current_user"));
    const firstName = sessionStorage.getItem(current_user.firstName) ?? "";
    const userRole = sessionStorage.getItem(current_user.userRole) ?? "";

    for (const el of document.getElementsByClassName("account-name")) {
      el.textContent = firstName;
    }

    for (const el of document.getElementsByClassName("role-info")) {
      el.textContent = userRole;
    }

    openProfile();

  }
  if (!response.ok) {
    alert("Invalid Input");
  }


}


function goBack() {
  window.location.href = "../dashboard/dashboard.html";
}

function openProfile() {
  window.open("profile.html", "_self");
}

function openEditProfile() {
  window.open("profile-edit.html", "_self");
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


function openNonMedicalConsumables(){
    window.open("../nonmedc/nonmedical-consumables.html", "_self")
}

function openMedicalConsumables(){
    window.open("../medc/medical-consumables.html", "_self")
}

function openHistory() {
  window.open("../history/history.html", "_self")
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

  if (document.querySelector(".edit-profile")) {
    showEdit();
  } else {
    showDetails();
  }
}

function editProfile(){
    window.open("profile-edit.html", "_self")
}

window.onload = init;

function openChangePassword() {
  let u = JSON.parse(sessionStorage.getItem("current_user"));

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

async function savePassword() {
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
    openProfile();

  }
  if (!response.ok) {
    alert("Invalid Input");
  }

  
  closePassword();
}