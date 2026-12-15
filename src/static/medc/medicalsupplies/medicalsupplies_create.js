window.addEventListener("DOMContentLoaded", async () => {
    // get the suppliers for the select
    const select = document.getElementById("medical_supplies_supplier_select");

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
});
// creates the medicalsupplies
async function create_medical_supplies() {
    response = await fetch(`${host}medical_supplies/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            type: "Medical Supplies",
            quantity: Number(document.getElementById("quantity").value),
            expiration_date: document.getElementById("date").value,
            medical_supplies: {
                supplier_id: Number(document.getElementById("medical_supplies_supplier_select").value),
                user_id: Number(sessionStorage.getItem("user_id")),
                item_name: document.getElementById("item_name").value,
                description: document.getElementById("description").value,
                unit: Number(document.getElementById("unit").value),
            }


        })
    });

    if (response.ok) {
        alert("Medical Supplies Created Succesfully");
        window.location.href = "medicalsupplies.html";

    }
    if (!response.ok) {
        alert("Invalid Input");
    }


}