function openFurniture(){
    window.open("furniture/furniture.html", "_self")
}

function openOfficeSupplies(){
    window.open("officesupplies/officesupplies.html", "_self")
}


function openElectronicDevices(){
    window.open("electronicdevices/electronic.html", "_self")
}

function openEquipment(){
    window.open("equipment/equipment.html", "_self")
}

function openMedicalConsumables() {
    window.open("../medc/medical-consumables.html", "_self");
}



function openSuppliers() {
    window.open("../supplier/suppliers.html", "_self");
}

function openBrand() {
    window.open("../brand/brands.html", "_self");
}

function openUserManagement() {
    window.open("../user/user.html", "_self");
}

function openHistory() {
    window.open("../history/history.html", "_self")
}

function openNonMedicalConsumables() {
    window.open("../nonmedc/nonmedical-consumables.html", "_self")
}

window.addEventListener("DOMContentLoaded", async () => {
    const firstName = sessionStorage.getItem("user_first_name") ?? "";
    const userRole = sessionStorage.getItem("user_role") ?? "";

    for (const el of document.getElementsByClassName("account-name")) {
        el.textContent = firstName;
    }

    for (const el of document.getElementsByClassName("role-info")) {
        el.textContent = userRole;
    }
});