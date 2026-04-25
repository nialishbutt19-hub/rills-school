function openForm() {
    document.getElementById("formModal").style.display = "flex";
}

function closeForm() {
    document.getElementById("formModal").style.display = "none";
}

function validateForm() {
    let age = document.getElementById("age").value;

    if (age < 5) {
        alert("Age must be 5 or above");
        return false;
    }

    alert("Application Submitted Successfully!");
    closeForm();
    return false;
}