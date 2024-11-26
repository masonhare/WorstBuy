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
            }
            else {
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
});
