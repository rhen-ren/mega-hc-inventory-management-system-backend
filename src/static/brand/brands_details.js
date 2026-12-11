async function get_brand(brand_id) {
    const response = await fetch(`${host}brands/${brand_id}`,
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