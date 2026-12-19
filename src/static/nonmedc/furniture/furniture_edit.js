// Populate edit form with current furniture details
window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  if (select) {
    await loadSuppliersSelect(select);
  }

  const furnitureId = new URLSearchParams(window.location.search).get("id");
  let raw = null;

  try {
    raw = JSON.parse(sessionStorage.getItem("current_furniture"));
  } catch (error) {
    raw = null;
  }

  const cached = normalizeFurniture(raw, furnitureId);
  if (!raw || (furnitureId && String(cached.furniture_id) !== String(furnitureId))) {
    if (furnitureId) {
      raw = await get_furniture_by_id(furnitureId);
      if (raw) {
        sessionStorage.setItem("current_furniture", JSON.stringify(raw));
      }
    }
  }

  if (!raw) {
    document.querySelector("h1").textContent = "FURNITURE NOT FOUND";
    return;
  }

  const f = normalizeFurniture(raw, furnitureId);
  const batchInput = document.getElementById("batch_id");
  if (batchInput) batchInput.value = f.batch_id;
  if (select) select.value = f.supplier_id;
  document.getElementById("furniture_id").value = f.furniture_id;
  document.getElementById("furniture_name").value = f.furniture_name;
  document.getElementById("condition").value = f.condition;
  document.getElementById("location").value = f.location;
  document.getElementById("description").value = f.description;
});

async function updateFurniture() {
  const furnitureId = new URLSearchParams(window.location.search).get("id");
  if (!furnitureId) {
    alert("Furniture not found.");
    return;
  }

  const supplierSelect = document.getElementById("supplier_id");
  const supplierValue = supplierSelect ? supplierSelect.value : "";

  const furniture_name = document.getElementById("furniture_name").value.trim();
  const description = document.getElementById("description").value.trim();
  const condition = document.getElementById("condition").value.trim();
  const location = document.getElementById("location").value.trim();

  if (!supplierValue || !furniture_name || !description || !condition || !location) {
    alert("Please select a supplier and fill in all furniture fields.");
    return;
  }

  try {
    const response = await fetch(`${host}furnitures/${encodeURIComponent(furnitureId)}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        supplier_id: supplierValue ? Number(supplierValue) : null,
        furniture: {
          furniture_name,
          description,
          condition,
          location,
        },
      }),
    });

    if (response.ok) {
      alert("Furniture Information Updated");
      window.location.href = "furniture.html";
    } else {
      throw new Error(`Furniture update request failed (${response.status}).`);
    }
  } catch (error) {
    console.error("Failed to update furniture:", error);
    alert("Failed to update furniture.");
  }
}
