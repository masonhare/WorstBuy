// code for resetPassword.ejs (no sessions because this is a public page):
document.addEventListener("DOMContentLoaded", () => {

    const resetPasswordForm = document.getElementById("reset-password");
    if(!resetPasswordForm) return; // If the form doesn't exist (showing invalid link message), exit the function
    // Get the form element with the class "reset-password" and add an event listener to it
    document.getElementById("reset-password").addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
            const formData = new FormData(e.target); // Get form data (e.target is the form element)
            const currentPassword = formData.get("current-password");
            const newPassword = formData.get("new-password");
            const confirmPassword = formData.get("confirm-password");

            //get the reset token from the url query string
            const urlParams = new URLSearchParams(window.location.search);
            const token = urlParams.get("token"); //get encoded token from url

            // Send a PUT request to the server with the form data
            //* Get the reset token from the URL query string.
            //* This is necessary because the verifyResetPasswordToken middleware expects the token to be passed in the query string.
            //* Note: Non-GET requests (like PUT) do not have direct access to the query string in the request body, so we include the token in the URL for the PUT request.
            const response = await fetch(`/auth/reset_password?token=${token}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json", // Inform server you're sending JSON data
                },
                body: JSON.stringify({ currentPassword, newPassword, confirmPassword }), // Serialize the body as JSON
            });

            const result = await response.json();

            if (response.status === 200) {
                alert("Password reset successfully!: " + result.message);
                //redirect to html success page
                window.location.href = "/auth/reset_password_success";
            } else if(response.status === 499){
                //redirect to session expired page
                window.location.href = "/session_expired";
            } else {
                alert("Failed to reset password: " + result.message);
            }
        } catch (error) {
            console.error("Error resetting password: ", error);
            alert("An error occurred. Please try again later.");
        }

    });
});