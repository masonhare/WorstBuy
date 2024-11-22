/**
 * @module signout-button
 * @description Handles the signout button click event and sends a request to logout the user.
 */
document.addEventListener("DOMContentLoaded", () => {
  const signoutButton = document.getElementById("signout-button"); // Login button

  /**
   * @event clickedSignoutButton
   * @description Calls logout function when the signout button is clicked.
   * @param {Event} e - The click event.
   * @listens signoutButton#click
   *
   */
  signoutButton.addEventListener("click", () => {
    logout();
  });
});

// backend call to myprofile/logout
/**
 * @function logout
 * @description Sends a post request to logout the user.
 * @returns {Promise<void>}
 * @throws {error} - An error is thrown if the fetch request fails.
 */
async function logout() {
  const response = await fetch("/myprofile/logout", {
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
}
