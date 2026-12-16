// Populate edit form with current medical equipment details
window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  if (select) {
    await loadSuppliersSelect(select);
  }

  const equipmentId = new URLSearchParams(window.location.search).get("id");
  let raw = null;

  try {
    raw = JSON.parse(sessionStorage.getItem("current_medical_equipment"));
  } catch (error) {
    raw = null;
  }

  const cached = normalizeEquipment(raw, equipmentId);
  if (
    !raw ||
    (equipmentId && String(cached.medical_equipment_id) !== String(equipmentId))
  ) {
    if (equipmentId) {
      raw = await get_medical_equipment_by_id(equipmentId);
      if (raw) {
        sessionStorage.setItem("current_medical_equipment", JSON.stringify(raw));
      }
    }
  }

  if (!raw) {
    document.querySelector("h1").textContent = "EQUIPMENT NOT FOUND";
    return;
  }

  const e = normalizeEquipment(raw, equipmentId);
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
  document.getElementById("medical_equipment_id").value = e.medical_equipment_id;
  document.getElementById("medical_equipment_name").value = e.medical_equipment_name;
  document.getElementById("model").value = e.model;
  document.getElementById("serial_number").value = e.serial_number;
  document.getElementById("condition").value = e.condition;
});

async function save_edit() {
  const equipmentId = new URLSearchParams(window.location.search).get("id");
  const supplierSelect = document.getElementById("supplier_id");
  const supplierValue = supplierSelect ? supplierSelect.value : "";

  const medical_equipment_name = document
    .getElementById("medical_equipment_name")
    .value.trim();
  const model = document.getElementById("model").value.trim();
  const serial_number = document.getElementById("serial_number").value.trim();
  const condition = document.getElementById("condition").value.trim();

  if (!supplierValue || !medical_equipment_name || !model || !serial_number || !condition) {
    alert("Please fill in all medical equipment fields.");
    return;
  }

  try {
    const response = await fetch(`${host}medical_equipments/${equipmentId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        supplier_id: Number(supplierValue),
        medical_equipment: {
          medical_equipment_name,
          model,
          serial_number,
          condition,
        },
      }),
    });

    if (response.ok) {
      alert("Medical Equipment Information Updated");
      window.location.href = "equipment.html";
    } else {
      alert("Invalid Input");
    }
  } catch (error) {
    console.error("Failed to update medical equipment:", error);
    alert("Failed to update medical equipment.");
  }
}
