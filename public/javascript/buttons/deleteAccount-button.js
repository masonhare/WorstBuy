// delete account button

document.addEventListener("DOMContentLoaded", () => {

    const deleteAccountButton = document.getElementById("delete-account-button"); // Delete account button

    deleteAccountButton.addEventListener("click", async () => {
        // delete account request
        const response = await fetch("/auth/delete_account", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            }
        });

        result = await response.json();
        console.log(result);
        alert("SUCCESS: " + result.message + "| Status code: " + response.status);

        if (response.status === 200) { //if the account is deleted successfully, log out the user
            // logout request
            const response = await fetch("/auth/logout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });
            const result = await response.json(); // Parse the JSON from the response


            alert("SUCCESS: " + result.message + "| Status code: " + response.status);
            window.location.href = "/"; // Redirect to home page after signout

        } else {
            console.log("Error deleting account");
            alert("Error: " + result.message);
            //* refresh the page
            location.reload();
        }


    });
});