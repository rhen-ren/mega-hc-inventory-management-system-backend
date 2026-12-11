
async function create_manufacturer()
{
    response = await fetch(`${host}manufacturers/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({
            manufacturer: document.getElementById("create_manufacturer_name_input").value
        })
    });

    data = await response.json();

    if(response.ok)
    {
        alert("Manufacturer Created");
        document.getElementById("create_manufacturer_id_input").value = data.manufacturer_id;
        window.location.href = "manufacturers.html";
    }
    if(!response.ok)
    {
        alert("Invalid Input");
    }
}