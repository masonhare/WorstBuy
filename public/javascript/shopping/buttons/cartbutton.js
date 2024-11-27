/**
 * @module cartbutton
 * @description Client-side JavaScript for handling the "View Cart" button functionality, redirecting the user to the cart page when clicked.
 */

document.addEventListener("DOMContentLoaded", () => {
  /**
   * DOMContentLoaded event fires when the initial HTML document has been completely loaded and parsed,
   * without waiting for stylesheets, images, and subframes to finish loading.
   */

  // Get the reference to the "View Cart" button element from the DOM
  const cartButton = document.getElementById("cart-button"); // Cart button element

  /**
   * Add a click event listener to the "View Cart" button
   * @event clickedCartButton
   * @description This event listener redirects the user to the cart page when the button is clicked.
   * @param {Event} e - The click event
   */
  cartButton.addEventListener("click", () => {
    // Redirect to the cart page when the "View Cart" button is clicked
    window.location.href = "/cart"; // Navigate to the /cart URL
  });
});
