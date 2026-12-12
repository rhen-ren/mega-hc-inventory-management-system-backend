
async function update_supplier(supplier_id, brand_id) {

    brand_id_replace = document.getElementById("supplier_edit_brand_name_select")?.value ?? "";
    brand_status = document.getElementById("supplier_edit_status_select")?.value ?? "";
    business_name = document.getElementById("supplier_edit_business_name_input").value;
    business_address = document.getElementById("supplier_edit_business_address_input").value;
    business_email = document.getElementById("supplier_edit_business_email_input").value;
    business_contact_number = document.getElementById("supplier_edit_business_contact_number_input").value;
    representative_first_name = document.getElementById("supplier_edit_representative_first_name_input").value;
    representative_middle_name = document.getElementById("supplier_edit_representative_second_name_input").value;
    representative_last_name = document.getElementById("supplier_edit_representative_last_name_input").value;
    representative_suffix = document.getElementById("supplier_edit_representative_suffix_input").value;
    representative_email = document.getElementById("supplier_edit_representative_email_input").value;
    representative_contact_number = document.getElementById("supplier_edit_representative_contact_number_input").value;

    const response = await fetch(`${host}suppliers/${supplier_id}/${brand_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                {
                    business_name: business_name,
                    business_address: business_address,
                    business_email_address: business_email,
                    business_contact_number: business_contact_number,
                    representative_first_name: representative_first_name,
                    representative_middle_name: representative_middle_name,
                    representative_last_name: representative_last_name,
                    representative_suffix: representative_suffix,
                    representative_email_address: representative_email,
                    representative_contact_number: representative_contact_number,
                    brand_id: brand_id_replace,
                    brand_status: brand_status
                }
            )
        }
    );

    return response;
}

async function delete_supplier(supplier_id) {
    const response = await fetch(`${host}suppliers/${supplier_id}`,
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