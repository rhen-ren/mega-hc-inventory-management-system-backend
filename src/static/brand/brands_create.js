document.addEventListener("DOMContentLoaded", async () => {
    const select = document.getElementById("create_brands_manufacturers_select");
    if (!select) {
        console.warn("Select element #create_brands_manufacturers_select not found.");
        return;
    }

    try {
        const items = await get_all_manufacturers(1, Number.MAX_SAFE_INTEGER);
        if (!Array.isArray(items)) {
            console.warn("Expected an array from get_all_manufacturers(), got:", items);
            return;
        }

        const fragment = document.createDocumentFragment();
        items.forEach((item) => {
            const name = item?.manufacturer;
            if (!name) return;

            fragment.append(new Option(name, item.manufacturer_id));
        });

        select.append(fragment);
    } catch (error) {
        console.error("Failed to load manufacturers:", error);
    }
});

async function get_all_manufacturers(page, limit)
{
    try {
        response = await fetch(`${host}manufacturers/?page=${page}&limit=${limit}`,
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


async function create_brands() {
    const select = document.getElementById("create_brands_manufacturers_select");
    const brand_name = document.getElementById("create_brand_name_input").value;

    if (!select || !select.value) {
        alert("Please select a manufacturer.");
        return;
    }

    const manufacturerId = Number(select.value);

    response = await fetch(`${host}brands/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            manufacturer_id: manufacturerId,
            brand_name: brand_name

        })
    });

    data = await response.json();

    if (response.ok) {
        alert("Brand Created");
        document.getElementById("create_brand_id_input").value = data.brand_id;
        window.location.href = "brands.html";
    }
    if (!response.ok) {
        alert("Invalid Input");
    }
}