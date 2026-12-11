

async function get_manufacturer(manufacturer_id)
{
    const response = await fetch(`${host}manufacturers/${manufacturer_id}`,
        {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type" : "application/json"
            }
        }
    );

    const data = await response.json();

    return data;
}