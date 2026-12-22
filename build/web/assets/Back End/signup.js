async function signUp() {
    const FirstName = document.getElementById("fname").value;
    const LastName = document.getElementById("lname").value;
    const Email = document.getElementById("email").value;
    const Phone = document.getElementById("phone").value;
    const Password = document.getElementById("password").value;
    const ConfirmPassword = document.getElementById("password2").value;



    const User = {
        FirstName: FirstName,
        LastName: LastName,
        Email: Email,
        Phone: Phone,
        Password: Password,
        ConfirmPassword: ConfirmPassword


    };

    const userJSON = JSON.stringify(User);
    const response = await fetch(
            "signUpServlet",
            {
                method: "POST",
                body: userJSON,
                headers: {
                    "Content-Type": "application/json"
                }
            }
    );
    
    if (response.ok) {
        const json = await response.json();
        if (json.status) {
            window.location ="verify-account.html";
        } else {
            Vendora.error(json.message);
        }
    } else {
        Vendora.error("Registraction Failed !");
    }
}

