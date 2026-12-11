async function update_brand(brand_id, brand_name, manufacturer_id) {
    const response = await fetch(`${host}brands/${brand_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                {
                    brand_name: brand_name,
                    manufacturer_id: manufacturer_id
                }
            )
        }
    );

    return response;
}

async function delete_brand(brand_id) {
    const response = await fetch(`${host}brands/${brand_id}`,
        {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

    return response;
}