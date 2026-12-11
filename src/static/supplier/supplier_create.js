async function create_supplier()
{
    try{
        response = await fetch("http://localhost:8000/suppliers/",
            {
                method: "POST",
                // credentials: "include",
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
                    representative_contact_number: document.getElementById("representative_contact_number").value

                    // TODO: supplier brand relationshipss kimikimikimm
                })
            });

        const data = await response.json();
        if(response.ok){
            alert("Supplier Created")

            document.getElementById("business_name").value = "";
            document.getElementById("business_address").value = "";
            document.getElementById("business_email").value = "";
            document.getElementById("business_contact_number").value = "";
            document.getElementById("representative_first_name").value = "";
            document.getElementById("representative_second_name").value = "";
            document.getElementById("representative_last_name").value = "";
            document.getElementById("representative_suffix").value = "";
            document.getElementById("representative_email").value = "";
            document.getElementById("representative_contact_number").value = "";
        }
    }
    catch(error){
        alert(error);
    }
}