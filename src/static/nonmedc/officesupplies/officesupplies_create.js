window.addEventListener("DOMContentLoaded", async () => {
  await loadSuppliersSelect(document.getElementById("supplier_id"));
});

async function submitOfficeSupply() {
  const supplierId = document.getElementById("supplier_id").value;
  const name = document.getElementById("office_supplies_name").value.trim();
  const quantity = Number(document.getElementById("quantity").value);
  const description = document.getElementById("description").value.trim();

  if (!supplierId || !name || !description || !Number.isInteger(quantity) || quantity < 1) {
    alert("Please select a supplier and enter a name, description, and valid quantity.");
    return;
  }

  try {
    const response = await fetch(`${host}office_supplies/`, {
      method: "POST",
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
    });

    if (!response.ok) {
      throw new Error(`Office Supplies create request failed (${response.status}).`);
    }

    alert("Office Supplies Created Successfully");
    window.location.href = "officesupplies.html";
  } catch (error) {
    console.error("Failed to create Office Supplies:", error);
    alert("Unable to create Office Supplies. Please try again.");
  }
}
