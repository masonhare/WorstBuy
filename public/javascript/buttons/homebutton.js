/**
 * @module homebutton
 * @description Client-side JavaScript for handling the "Home" button functionality, redirecting the user to the home page when clicked.
 */


document.addEventListener("DOMContentLoaded", () => {

  const homebutton = document.getElementById("home-button"); // Home button

  /**
   * Add a click event listener to the "Home" button
   * @event clickedHomeButton
   * @description This event listener redirects the user to the home page when the button is clicked.
   * @param {Event} e - The click event
   */
  homebutton.addEventListener("click", () => {
    //redirect to the home page
    window.location.href = "/"; // Redirect to the home page
  });
});
