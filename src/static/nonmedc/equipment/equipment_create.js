window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  if (select) {
    await loadSuppliersSelect(select);
    if (typeof updateSubmitState === "function") {
      updateSubmitState();
    }
  }
});

// Create medical equipment records in the backend
async function create_medical_equipment(equipmentData) {
  try {
    const response = await fetch(`${host}medical_equipments/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(equipmentData),
    });

    if (response.ok) {
      alert("Medical Equipment Created Successfully");
      window.location.href = "equipment.html";
    } else {
      alert("Invalid Input");
    }
  } catch (error) {
    console.error("Failed to create medical equipment:", error);
    alert("Failed to create medical equipment.");
  }
}
