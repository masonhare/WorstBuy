/** 
 * @module signin-button
 * @description Contains the JavaScript code for the "Sign In" button on the homepage to redirect to the login/register page.
*/
document.addEventListener("DOMContentLoaded", () => {
  const signinButton = document.getElementById("signin-button"); // Login button

  if (signinButton) { // Check if the login button exists because user may already be logged in
    // Go to register/login screen (auth.ejs) when the login/register button is clicked
    /**
     * @event clickedSigninButton
     * @description Redirects the user to the login/register page when the "Sign In" button is clicked.
     * @listens signinButton:click
     */
    signinButton.addEventListener("click", () => {
      window.location.href = "/auth"; // Redirect to the auth page
    });
  }
});
