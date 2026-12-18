
document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("user_management_page_button");
    if (!button) return;

    button.disabled = sessionStorage.getItem("user_role") !== "Super Admin";
});
