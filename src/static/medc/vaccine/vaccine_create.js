
window.addEventListener("DOMContentLoaded", async () => {
    // get the suppliers for the select
    const select = document.getElementById("vaccine_create_supplier_select");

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

async function create_vaccine() {
    response = await fetch(`${host}vaccines/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            type: "Vaccine",
            quantity: Number(document.getElementById("quantity").value),
            expiration_date: document.getElementById("expiration_date").value,
            vaccine: {
                supplier_id: Number(document.getElementById("vaccine_create_supplier_select").value),
                user_id: Number(sessionStorage.getItem("user_id")),
                vaccine_name: document.getElementById("vaccine_name").value,
                doses_per_vial: document.getElementById("doses_per_vial").value,
                dosage_form: document.getElementById("dosage_form").value,
                target_disease: document.getElementById("target_disease").value,
                storage_condition: document.getElementById("storage_condition").value
            }


        })
    });

    if (response.ok) {
        alert("Vaccine Created Successfully");
        window.location.href = "vaccine.html";

    }
    if (!response.ok) {
        alert("Invalid Input");
    }


}