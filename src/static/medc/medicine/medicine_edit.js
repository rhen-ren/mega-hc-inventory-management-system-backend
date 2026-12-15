// populate natin ng details yung input on load ng file
window.addEventListener("DOMContentLoaded", async () => {
    // get the suppliers for the select
    const select = document.getElementById("edit_select_supplier_id");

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
    const current_medicine = JSON.parse(sessionStorage.getItem("current_medicine"));
  

    document.getElementById("edit_batch_id").value = current_medicine.batch.batch_id;
    document.getElementById("edit_medicine_name").value = current_medicine.medicine.medicine_name;
    document.getElementById("edit_select_supplier_id").value = current_medicine.batch.supplier_id;
    document.getElementById("edit_dosage_strength").value = current_medicine.medicine.dosage_strength;
    document.getElementById("edit_form").value = current_medicine.medicine.form;
    document.getElementById("edit_quantity").value = current_medicine.quantity;
    document.getElementById("edit_expiration_date").value = current_medicine.expiration_date;



});

async function save_edit()
{
    batch_id = new URLSearchParams(window.location.search).get("id")
    response = await fetch(`${host}medicines/${batch_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                type: "Medicine",
                quantity: Number(document.getElementById("edit_quantity").value),
                expiration_date: document.getElementById("edit_expiration_date").value,
                medicine: {
                    supplier_id: Number(document.getElementById("edit_select_supplier_id").value),
                    user_id: Number(sessionStorage.getItem("user_id")),
                    medicine_name: document.getElementById("edit_medicine_name").value,
                    dosage_strength: document.getElementById("edit_dosage_strength").value,
                    form: document.getElementById("edit_form").value,
                }
            })
        }
    );

    if(response.ok)
    {
        alert("Medicine Information Updated");
        window.location.href = "medicine.html";
    }
    if(!response.ok)
    {
        alert("Invalid Input")
    }
}