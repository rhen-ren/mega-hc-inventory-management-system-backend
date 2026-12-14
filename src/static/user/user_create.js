async function create_user(){


    response = await fetch(`${host}users/`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            employee_number: document.getElementById("employee_number").value,
            role_id: Number(document.getElementById("role").value),
            first_name: document.getElementById("first_name").value,
            middle_name: document.getElementById("middle_name").value,
            last_name: document.getElementById("last_name").value,
            suffix: document.getElementById("suffix").value,
            birthdate: document.getElementById("birthdate").value,
            email_address: document.getElementById("email_address").value,
            phone_number: document.getElementById("phone_number").value,
            password: document.getElementById("password").value

        })
    });

    if (response.ok) {
        alert("User Created Succesfully");
        window.location.href = "user.html";

    }
    if (!response.ok) {
        alert("Invalid Input or Email already exist");
    }


}