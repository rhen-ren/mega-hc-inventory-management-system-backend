window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  await loadSuppliersSelect(select);

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.querySelector("h1").textContent = "OFFICE SUPPLY NOT FOUND";
    return;
  }

  try {
    const raw = await get_office_supply_by_id(id);
    if (!raw) {
      document.querySelector("h1").textContent = "OFFICE SUPPLY NOT FOUND";
      return;
    }

    sessionStorage.setItem("current_office_supply", JSON.stringify(raw));
    const item = normalizeOfficeSupply(raw, id);
    document.getElementById("batch_id").value = item.batch_id;
    select.value = item.supplier_id;
    document.getElementById("office_supplies_name").value = item.office_supplies_name;
    document.getElementById("quantity").value = item.quantity;
    document.getElementById("description").value = item.description;
  } catch (error) {
    console.error("Failed to load Office Supply for editing:", error);
    document.querySelector("h1").textContent = "UNABLE TO LOAD OFFICE SUPPLY";
  }
});

async function save_edit() {
  const id = new URLSearchParams(window.location.search).get("id");
  const supplierId = document.getElementById("supplier_id").value;
  const name = document.getElementById("office_supplies_name").value.trim();
  const quantity = Number(document.getElementById("quantity").value);
  const description = document.getElementById("description").value.trim();

  if (!id || !supplierId || !name || !description || !Number.isInteger(quantity) || quantity < 1) {
    alert("Please select a supplier and enter a name, description, and valid quantity.");
    return;
  }

  try {
    const response = await fetch(
      `${host}office_supplies/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier_id: Number(supplierId),
          office_supplies: {
            office_supplies_name: name,
            description,
            quantity,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Office Supplies update request failed (${response.status}).`);
    }

    alert("Office Supply Information Updated");
    window.location.href = "officesupplies.html";
  } catch (error) {
    console.error("Failed to update Office Supply:", error);
    alert("Unable to update Office Supply. Please try again.");
  }
}
