// Populate edit form with current electronic device details
window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  if (select) {
    await loadSuppliersSelect(select);
  }

  const deviceId = new URLSearchParams(window.location.search).get("id");
  let raw = null;

  try {
    raw = JSON.parse(sessionStorage.getItem("current_electronic_device"));
  } catch (error) {
    raw = null;
  }

  const cached = normalizeElectronic(raw, deviceId);
  if (
    !raw ||
    (deviceId && String(cached.electronic_device_id) !== String(deviceId))
  ) {
    if (deviceId) {
      raw = await get_electronic_device_by_id(deviceId);
      if (raw) {
        sessionStorage.setItem("current_electronic_device", JSON.stringify(raw));
      }
    }
  }

  if (!raw) {
    document.querySelector("h1").textContent = "ELECTRONIC DEVICE NOT FOUND";
    return;
  }

  const e = normalizeElectronic(raw, deviceId);
  const batchInput = document.getElementById("batch_id");
  if (batchInput) batchInput.value = e.batch_id;
  if (select) {
    if (e.supplier_id) {
      select.value = String(e.supplier_id);
    } else if (e.supplier) {
      const matched = Array.from(select.options).find(
        (opt) => opt.textContent === e.supplier
      );
      if (matched) select.value = matched.value;
    }
  }
  document.getElementById("electronic_device_id").value = e.electronic_device_id;
  document.getElementById("electronic_device_name").value = e.electronic_device_name;
  document.getElementById("model").value = e.model;
  document.getElementById("serial_number").value = e.serial_number;
  document.getElementById("assigned_department").value = e.assigned_department;
  document.getElementById("condition").value = e.condition;
});

async function save_edit() {
  const deviceId = new URLSearchParams(window.location.search).get("id");
  const supplierSelect = document.getElementById("supplier_id");
  const supplierValue = supplierSelect ? supplierSelect.value : "";

  const electronic_device_name = document
    .getElementById("electronic_device_name")
    .value.trim();
  const model = document.getElementById("model").value.trim();
  const serial_number = document.getElementById("serial_number").value.trim();
  const assigned_department = document
    .getElementById("assigned_department")
    .value.trim();
  const condition = document.getElementById("condition").value.trim();

  if (
    !supplierValue ||
    !electronic_device_name ||
    !model ||
    !serial_number ||
    !assigned_department ||
    !condition
  ) {
    alert("Please fill in all electronic device fields.");
    return;
  }

  try {
    const response = await fetch(`${host}electronic_devices/${deviceId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        supplier_id: Number(supplierValue),
        electronic_device: {
          electronic_device_name,
          model,
          serial_number,
          assigned_department,
          condition,
        },
      }),
    });

    if (response.ok) {
      alert("Electronic Device Information Updated");
      window.location.href = "electronic.html";
    } else {
      alert("Invalid Input");
    }
  } catch (error) {
    console.error("Failed to update electronic device:", error);
    alert("Failed to update electronic device.");
  }
}
