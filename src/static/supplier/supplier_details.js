async function get_supplier(brand_id, brand_name) {
    const response = await fetch(`${host}suppliers/${brand_id}/${brand_name}`,
        {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

    const data = await response.json();

    return data;
}