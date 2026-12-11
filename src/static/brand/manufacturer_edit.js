
async function update_manufacturer(manufacturer_id, manufacturer_name) {
    const response = await fetch(`${host}manufacturers/${manufacturer_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                {
                    manufacturer: manufacturer_name
                }
            )
        }
    );

    return response;
}

async function delete_manufacturer(manufacturer_id)
{
    const response = await fetch(`${host}manufacturers/${manufacturer_id}`,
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