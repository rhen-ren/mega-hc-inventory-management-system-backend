document.addEventListener("DOMContentLoaded", async () => {
    const select = document.getElementById("supplier_brand_name_select");

    try {
        const items = await get_all_brands(1, Number.MAX_SAFE_INTEGER);

        const fragment = document.createDocumentFragment();
        items.forEach((item) => {
            const name = item?.brand_name;
            if (!name) return;

            fragment.append(new Option(name, item.brand_id));
        });

        select.append(fragment);
    } catch (error) {
        console.error("Failed to load brands:", error);
    }
});

async function get_all_brands(page, limit) {
    try {
        response = await fetch(`${host}brands/?page=${page}&limit=${limit}`,
            {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        data = await response.json();
        return data;
    }
    catch (error) {

    }
}


async function create_supplier()
{

    brand_id = document.getElementById("supplier_brand_name_select")?.value ?? "";
    brand_status = document.getElementById("supplier_create_status_select")?.value ?? "";
    response = await fetch(`${host}suppliers/`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify({
                business_name: document.getElementById("business_name").value,
                business_address: document.getElementById("business_address").value,
                business_email_address: document.getElementById("business_email").value,
                business_contact_number: document.getElementById("business_contact_number").value,
                representative_first_name: document.getElementById("representative_first_name").value,
                representative_middle_name: document.getElementById("representative_second_name").value,
                representative_last_name: document.getElementById("representative_last_name").value,
                representative_suffix: document.getElementById("representative_suffix").value,
                representative_email_address: document.getElementById("representative_email").value,
                representative_contact_number: document.getElementById("representative_contact_number").value,

                // TODO: supplier brand relationshipss kimikimikimm
                brand_id: Number(brand_id),
                brand_status: brand_status 
            })
        });

    const data = await response.json();
    if (response.ok) {
        alert("Brand Created");
        window.location.href = "suppliers.html";
    }
    if (!response.ok) {
        alert("Invalid Input");
    }
  
}