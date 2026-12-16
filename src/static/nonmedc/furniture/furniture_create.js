window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("furniture_create_supplier_select");
  if (select) {
    await loadSuppliersSelect(select);
  }
});

// Create furniture records in the backend
async function create_furniture(furnituredata) {
  try {
    const response = await fetch(`${host}furnitures/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(furnituredata),
    });

    if (response.ok) {
      alert("Furnitures Created Successfully");
      window.location.href = "furniture.html";
    } else {
      alert("Invalid Input");
    }
  } catch (error) {
    console.error("Failed to create furniture:", error);
    alert("Failed to create furniture.");
  }
}
