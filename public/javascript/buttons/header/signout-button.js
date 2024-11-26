/**
 * @module signout-button
 * @description Handles the signout button click event and sends a request to logout the user.
 */


document.addEventListener("DOMContentLoaded", () => {
  // Import the logout function from the logout module

  const signoutButton = document.getElementById("signout-button"); // Logout button

  if (signoutButton) { // Check if the logout button exists because user may not be logged in
    /**
     * @event clickedSignoutButton
     * @description Calls logout function when the signout button is clicked.
     * @param {Event} e - The click event.
     * @listens signoutButton#click
     *
     */
    signoutButton.addEventListener("click", async () => {
      const response = await fetch("/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const result = await response.json(); // Parse the JSON from the response

      if (response.ok) {
        alert("SUCCESS: " + result.message + "| Status code: " + response.status);
        window.location.href = "/"; // Redirect to home page after signout
      } else {
        alert("ERROR: " + result.message + "| Status code: " + response.status);
        throw new Error(result.message);
      }
    });
  }
});

