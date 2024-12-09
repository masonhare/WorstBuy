/**
 * @module auth
 * @description Client-side JavaScript for handling the authentication forms (login and registration form functionality), 
 * including form switching and server communication.
 */

document.addEventListener("DOMContentLoaded", () => {

  // Get references to form elements from auth.ejs
  const loginForm = document.getElementById("login-form"); // Login form element
  const registerForm = document.getElementById("register-form"); // Register form element

  // Get references to buttons and links from auth.ejs
  const registerLink = document.getElementById("register-link"); // Link to switch to Register form
  const loginLink = document.getElementById("login-link"); // Link to switch to Login form

  // Get references to error messages from auth.ejs
  const loginErrorMessage = document.getElementById("login-error-message"); // Error message for login
  const registerErrorMessage = document.getElementById("register-error-message"); // Error message for registration

  //* hide the bottom fluid container of the header since it is not needed in the auth page
  document.querySelector('.bottom-fluid-container').classList.add('hidden');



  /**
   * Switch to Register form when the register link is clicked.
   * 
   * @event clickedRegisterLink
   * @description This event listener hides the login form and shows the register form when the register link is clicked.
   * @listens registerLink#click
   * @param {Event} e - The click event
   */
  registerLink.addEventListener("click", (e) => {
    e.preventDefault(); // Prevent default link behavior
    loginForm.classList.add("hidden"); // Hide the login form
    registerForm.classList.remove("hidden"); // Show the register form
  });

  /**
   * Switch to Login form when the login link is clicked.
   * 
   * @event clickedLoginLink
   * @description This event listener switches the form displayed on the page from the register form to the login form.
   * @listens loginLink#click
   * @param {Event} e - The click event
   */
  loginLink.addEventListener("click", (e) => {
    e.preventDefault(); // Prevent default link behavior
    registerForm.classList.add("hidden"); // Hide the register form
    loginForm.classList.remove("hidden"); // Show the login form
  });

  /**
   * Handle login form submission.
   * 
   * @event submittedLogin
   * @description This event listener sends a POST request to the server with the login form data (email and password).
   * @listens loginForm#submit
   * @param {Event} e - The submit event
   * @returns {Promise<void>} - A promise that resolves when the login request is complete
   * @throws {Error} - An error if the login request fails
   */
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault(); // Prevent form from reloading the page

    const email = document.getElementById("login-email").value; // Get email input value
    const password = document.getElementById("login-password").value; // Get password input value

    try {
      const response = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json(); // Parse response data

      if (response.status === 200) { // successful login
        alert("SUCCESS: " + result.message);
        window.location.href = "/";
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else if (response.status === 500) { // backend error
        throw new Error(result.message);
      } else { // user mistake
        loginErrorMessage.textContent = result.message;
        loginErrorMessage.classList.remove("hidden");
      }
    } catch (error) {
      loginErrorMessage.textContent = "Error with backend";
      loginErrorMessage.classList.remove("hidden");
      console.error("Error during login: ", error);
    }
  });

  /**
   * Handle register form submission.
   * 
   * @event submittedRegistration
   * @description This event listener sends a POST request to the server with the registration form data (email and password).
   * @listens registerForm#submit
   * @param {Event} e - The submit event
   * @returns {Promise<void>} - A promise that resolves when the registration request is complete
   * @throws {Error} - An error if the registration request fails
   */
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault(); // Prevent form from submitting

    const name = document.getElementById("register-name").value; // Get name input value
    const email = document.getElementById("register-email").value; // Get email input value
    const password = document.getElementById("register-password").value; // Get password input value

    try {
      const response = await fetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const result = await response.json(); // Parse response data

      if (response.status === 200) { // successful registration
        alert("SUCCESS: " + result.message);
        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else if (response.status === 500) { // backend error
        throw new Error(result.message);
      } else { // user mistake
        registerErrorMessage.textContent = result.message;
        registerErrorMessage.classList.remove("hidden");
      }

    } catch (error) {
      registerErrorMessage.textContent = "Error with backend";
      registerErrorMessage.classList.remove("hidden");
      console.error("Error during registration:", error);
    }
  });
});
