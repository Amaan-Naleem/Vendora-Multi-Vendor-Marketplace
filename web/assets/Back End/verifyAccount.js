async function verifyAccount() {
    const code1 = document.getElementById("code1").value;
    const code2 = document.getElementById("code2").value;
    const code3 = document.getElementById("code3").value;
    const code4 = document.getElementById("code4").value;
    const code5 = document.getElementById("code5").value;
    const code6 = document.getElementById("code6").value;

    const verificationCode = code1 + code2 + code3 + code4 + code5 + code6;

    const verification = {
        verificationCode: verificationCode
    };

    const   verificationJSON = JSON.stringify(verification);


    const response = await fetch(
            "verifyAcccount",
            {
                method: "POST",
                body: verificationJSON,
                header: {
                    "Content-Type": "application/json"
                }
            }
    );
    
    if (response.ok) {
        const json  = await response.json();
        if (json.status || json.message === "verification Successful") {
            Vendora.success("Registration Success !");
            setTimeout(() => {
                window.location = "index.html";
            }, 2000);
        } else {
            if (json.message === "Email Not Found !") {
                window.location ="signin.html";
            } else {
                 Vendora.error(json.message);
            }

        }
    } else {
         Vendora.error("Verification Failed !");
    }
}