window.addEventListener("DOMContentLoaded", async () => {
  const select = document.getElementById("supplier_id");
  if (select) {
    await loadSuppliersSelect(select);
    if (typeof updateSubmitState === "function") {
      updateSubmitState();
    }
  }
});

// Create electronic device records in the backend
async function create_electronic_device(deviceData) {
  try {
    const response = await fetch(`${host}electronic_devices/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(deviceData),
    });

    if (response.ok) {
      alert("Electronic Devices Created Successfully");
      window.location.href = "electronic.html";
    } else {
      alert("Invalid Input");
    }
  } catch (error) {
    console.error("Failed to create electronic device:", error);
    alert("Failed to create electronic device.");
  }
}
