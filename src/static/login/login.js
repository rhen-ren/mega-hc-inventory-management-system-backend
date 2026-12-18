const account = 
  {
    email_addresss: "testtest@gmail.com",
    password: "hello"
  };

host = "/"
async function authentication(){
  var email = document.getElementById("email").value;
  var pass = document.getElementById("pass").value;

  response = await fetch(`${host}users/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(
      {
        username: email,
        password: pass
      }
    )
  });

  if (response.status === 403)
  {
    alert("Access Denied: Account Disabled")
    return;
    sessionStorage.clear();
  }
  if (!response.ok) {
    alert("Wrong Password or Username");
    return;
    sessionStorage.clear();
  }

  result = await response.json();



  if (response.ok) {
    console.log(result);
    sessionStorage.setItem("user_first_name", result.first_name);
    sessionStorage.setItem("user_role", result.role.role);
    sessionStorage.setItem("user_id", result.user_id);

    window.location.href = "../dashboard/dashboard.html";

  }

    
}
