// Initiate the script after the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {

    const resetPasswordButton = document.getElementById("reset-password-button"); // Reset password button

    resetPasswordButton.addEventListener("click", async () => {
        // Disable the button to prevent spamming
        resetPasswordButton.disabled = true;
        const originalButtonText = resetPasswordButton.textContent; // Store the original button text
        resetPasswordButton.textContent = "Please wait..."; // Change button text to indicate processing

        try {
            // reset password request
            const response = await fetch("/auth/reset_password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                }
            });

            const result = await response.json();
            console.log(result);

            if (response.status === 200) { //if the account reset password is successful
                alert("SUCCESS: " + result.message + "| Status code: " + response.status);
                window.location.href = "/"; // Redirect to home page after signout

            } else if (response.status === 499) {
                //redirect to session expired page
                window.location.href = "/session_expired";
            } else {
                console.log("Error resetting password");
                alert("Error: " + result.message);
                location.reload(); // refresh the page
            }

        } catch (error) {
            console.error("Error during password reset request: ", error);
            alert("An error occurred while processing your request.");
        } finally {
            // Re-enable the button after request completes or fails
            resetPasswordButton.disabled = false;
            resetPasswordButton.textContent = originalButtonText; // Reset button text
        }
    });



    const deleteAccountButton = document.getElementById("delete-account-button"); // Delete account button

    deleteAccountButton.addEventListener("click", async () => {
        // Disable the button to prevent spamming
        deleteAccountButton.disabled = true;
        const originalButtonText = deleteAccountButton.textContent; // Store the original button text
        deleteAccountButton.textContent = "Please wait..."; // Change button text to indicate processing

        let response;
        let result;
        try {
            // delete account request
            response = await fetch("/auth/delete_account", {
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
                response = await fetch("/auth/logout", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
                result = await response.json(); // Parse the JSON from the response


                alert("SUCCESS: " + result.message + "| Status code: " + response.status);
                window.location.href = "/"; // Redirect to home page after signout
            } else if(response.status === 499){
                //redirect to session expired page
                window.location.href = "/session_expired";
            } else {
                console.log("Error deleting account");
                alert("Error: " + result.message);
                //* refresh the page
                location.reload();
            }
        } catch (error) {
            console.error("Error during account deletion request: ", error);
            alert("An error occurred while processing your request.");
        } finally {
            // Re-enable the button after request completes or fails
            deleteAccountButton.disabled = false;
            deleteAccountButton.textContent = originalButtonText; // Reset button text
        }


    });


});
