
window.addEventListener("DOMContentLoaded", async () =>{
    // get the suppliers for the select
    const select = document.getElementById("medicine_create_supplier_select");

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
// creates the medicine
async function create_medicine() {
    response = await fetch(`${host}medicines/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            type: "Medicine",
            quantity: Number(document.getElementById("quantity").value),
            expiration_date: document.getElementById("date").value,
            medicine: {
                supplier_id: Number(document.getElementById("medicine_create_supplier_select").value),
                user_id: Number(sessionStorage.getItem("user_id")),
                medicine_name: document.getElementById("medicine_name").value,
                dosage_strength: document.getElementById("dosage_strength").value,
                form: document.getElementById("dosage_form").value,
            }


        })
    });

    if (response.ok) {
        alert("Medicine Created Succesfully");
        window.location.href = "medicine.html";

    }
    if (!response.ok) {
        alert("Invalid Input");
    }


}