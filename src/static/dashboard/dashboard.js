const host = "/";

const dashboardMetrics = {
  "count-medicine-vaccine": "medicine_vaccine_units",
  "count-med-supplies": "medical_supplies_units",
  "count-office-supplies": "office_supplies_units",
  "count-furn-devi-equi": "furniture_device_equipment",
  "count-user": "users",
  "count-in": "in_last_30_days",
  "count-out": "out_last_30_days",
  "count-batches-in-stock": "batches_in_stock",
  "count-batches-expiring-90": "batches_expiring_90_days",
  "count-batches-expired": "expired_batches",
  "count-units-risk": "units_at_risk",
  "count-depleted": "depleted_batches",
  "count-assets": "total_assets",
  "count-batches": "asset_batches_received",
  "count-replacement": "assets_needing_replacement",
  "count-good": "assets_good_condition",
  "count-super-admin": "super_admin_users",
  "count-inventory-personnel": "inventory_personnel_users",
  "count-disabled": "disabled_accounts",
};

async function loadDashboard() {
  const status = document.getElementById("dashboard-status");
  try {
    const response = await fetch(`${host}dashboard/summary`, {
      method: "GET",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(`Dashboard summary request failed (${response.status}).`);
    }

    const summary = await response.json();
    Object.entries(dashboardMetrics).forEach(([elementId, field]) => {
      const element = document.getElementById(elementId);
      if (element) {
        const value = summary[field];
        if (!Number.isFinite(value)) {
          throw new Error(`Dashboard summary is missing a numeric value for ${field}.`);
        }
        element.textContent = new Intl.NumberFormat().format(value);
      }
    });
    status.textContent = "";
  } catch (error) {
    console.error("Failed to load dashboard summary:", error);
    Object.keys(dashboardMetrics).forEach((elementId) => {
      const element = document.getElementById(elementId);
      if (element) element.textContent = "Unavailable";
    });
    status.textContent = "Dashboard data could not be loaded.";
  }
}

function populateUserProfile() {
  document.getElementById("side_bar_username").textContent =
    sessionStorage.getItem("user_first_name") || "";
  document.getElementById("side_bar_role").textContent =
    sessionStorage.getItem("user_role") || "";
}

function openBatch() {
  window.location.href = "batch/batch.html";
}

function openSuppliers() {
  window.location.href = "../supplier/suppliers.html";
}

function openBrand() {
  window.location.href = "../brand/brands.html";
}

function openMedicalConsumables() {
  window.location.href = "../medc/medical-consumables.html";
}

function openNonMedicalConsumables() {
  window.location.href = "../nonmedc/nonmedical-consumables.html";
}

function openUserManagement() {
  window.location.href = "../user/user.html";
}

function openHistory() {
  window.location.href = "../history/history.html";
}

async function logout() {
  try {
    const response = await fetch(`${host}users/logout`, {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(`Logout request failed (${response.status}).`);
    }

    sessionStorage.clear();
    window.location.href = "../login/login.html";
  } catch (error) {
    console.error("Failed to log out:", error);
    alert("Unable to log out. Please try again.");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  populateUserProfile();
  loadDashboard();
});
