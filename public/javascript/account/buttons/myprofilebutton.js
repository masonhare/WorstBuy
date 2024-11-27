/**
 * @module myprofilebutton
 * @description Client-side JavaScript for handling the "My Profile" button functionality, redirecting the user to the profile page when clicked.
 */
document.addEventListener("DOMContentLoaded", () => {

  // Go to profile page when the profile button is clicked
  const profileButton = document.getElementById("myprofile-button"); // Profile button

  if (profileButton) { // only if the button exists because user may not be logged in
    /**
   * Add a click event listener to the "Home" button
   * @event clickedProfileButton
   * @description This event listener redirects the user to the profile page when the button
   * @param {Event} e - The click event
   */
    profileButton.addEventListener("click", () => {
      //redirect to myprofile page
      window.location.href = "/myprofile"; // Redirect to the profile page
    });
  }
});
