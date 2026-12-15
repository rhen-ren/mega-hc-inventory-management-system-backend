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
    const current_vaccine = JSON.parse(sessionStorage.getItem("current_vaccine"));


    document.getElementById("edit_batch_id").value = current_vaccine.batch.batch_id;
    document.getElementById("vaccine_name").value = current_vaccine.vaccine.vaccine_name;
    document.getElementById("supplier_id").value = current_vaccine.batch.supplier_id;
    document.getElementById("doses_per_vial").value = current_vaccine.vaccine.doses_per_vial;
    document.getElementById("dosage_form").value = current_vaccine.vaccine.dosage_form;
    document.getElementById("quantity").value = current_vaccine.quantity;
    document.getElementById("expiration_date").value = current_vaccine.expiration_date;
    document.getElementById("storage_condition").value = current_vaccine.vaccine.storage_condition;
    document.getElementById("target_disease").value = current_vaccine.vaccine.target_disease;



});

async function save_edit() {
    batch_id = new URLSearchParams(window.location.search).get("id")
    response = await fetch(`${host}vaccines/${batch_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                type: "Vaccine",
                quantity: Number(document.getElementById("quantity").value),
                expiration_date: document.getElementById("expiration_date").value,
                vaccine: {
                    supplier_id: Number(document.getElementById("supplier_id").value),
                    user_id: Number(sessionStorage.getItem("user_id")),
                    vaccine_name: document.getElementById("vaccine_name").value,
                    doses_per_vial: document.getElementById("doses_per_vial").value,
                    dosage_form: document.getElementById("dosage_form").value,
                    target_disease: document.getElementById("target_disease").value,
                    storage_condition: document.getElementById("storage_condition").value
                    
                }
            })
        }
    );

    if (response.ok) {
        alert("Vaccine Information Updated");
        window.location.href = "vaccine.html";
    }
    if (!response.ok) {
        alert("Invalid Input")
    }
}