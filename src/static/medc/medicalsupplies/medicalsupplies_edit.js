// populate natin ng details yung input on load ng file
window.addEventListener("DOMContentLoaded", async () => {
    // get the suppliers for the select
    const select = document.getElementById("supplier_id");

    try {
        response = await fetch(`${host}suppliers/?page=1&limit=${Number.MAX_SAFE_INTEGER}`,
            {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        items = await response.json();

        const fragment = document.createDocumentFragment();
        items.forEach((item) => {
            const name = item?.business_name;
            if (!name) return;

            fragment.append(new Option(name, item.supplier_id));
        });

        select.append(fragment);
    } catch (error) {
        console.error("Failed to load Suppliers:", error);
    }

    // get current medicine from the session huwaw
    const current_medical_supplies = JSON.parse(sessionStorage.getItem("current_medical_supplies"));


    document.getElementById("edit_batch_id").value = current_medical_supplies.batch.batch_id;
    document.getElementById("supplier_id").value = current_medical_supplies.batch.supplier_id;
    document.getElementById("medical_supplies_name").value = current_medical_supplies.medical_supplies.item_name;
    document.getElementById("unit").value = current_medical_supplies.medical_supplies.unit;
    document.getElementById("description").value = current_medical_supplies.medical_supplies.description;
    document.getElementById("quantity").value = current_medical_supplies.quantity;
    document.getElementById("expiration_date").value = current_medical_supplies.expiration_date;



});

async function save_edit() {
    batch_id = new URLSearchParams(window.location.search).get("id")
    response = await fetch(`${host}medical_supplies/${batch_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                type: "Medical Supplies",
                quantity: Number(document.getElementById("quantity").value),
                expiration_date: document.getElementById("expiration_date").value,
                medical_supplies: {
                    supplier_id: Number(document.getElementById("supplier_id").value),
                    user_id: Number(sessionStorage.getItem("user_id")),
                    item_name: document.getElementById("medical_supplies_name").value,
                    unit: Number(document.getElementById("unit").value),
                    description: document.getElementById("description").value
                }
            })
        }
    );

    if (response.ok) {
        alert("Medicine Information Updated");
        window.location.href = "medicalsupplies.html";
    }
    if (!response.ok) {
        alert("Invalid Input")
    }
}