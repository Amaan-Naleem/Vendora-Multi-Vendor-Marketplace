async function signIn() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    
    
    const  signIn = {
        email: email,
        password: password
                
    };
    const signInJSON = JSON.stringify(signIn);
    
    const response = await fetch(
            "SignIn",
            {
                method: "POST",
                body: signInJSON,
                headers: {
                    "Content-Type": "application/json"
                }
            }
    );
    if (response.ok) {
        const json = await response.json();
        if (json.status) {
            if (json.message === "Your email address hasn't been verified yet. Please try creating your account again.") {
                window.location= "verify-account.html";
            } else {
                window.location = "index.html";
            }
        } else {
             Vendora.error(json.message);
        }
    } else {
         Vendora.error("Sign In Failed !");
    }
}



async function authanticationUser(){
    const response  = await fetch("SignIn");
    
    if (response.ok) {
        const json  = await response.json();
        if (json.message === "1") {
            window.location ="index.html";
        }
    } else {
    }
}