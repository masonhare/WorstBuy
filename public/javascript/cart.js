/**
 * @module cart
 * @description Client-side JavaScript for managing shopping cart functionality, 
 * including logging cart access token status, updating items, removing items, clearing the cart, 
 * and proceeding to checkout.
 */

document.addEventListener("DOMContentLoaded", () => {
  /**
   * Check the status of the cart's access token and display the remaining time.
   * 
   * @async
   * @function checkTokenStatus
   * @description This function sends a GET request to the server to check the status of the cart access token.
   * @returns {Promise<void>} Resolves when the token status has been checked and logged.
   */
  async function checkTokenStatus() {
    try {
      const response = await fetch("/cart/token_status");
      const result = await response.json();

      if (response.status === 200 || response.status === 201) {
        console.log(result); // Log token status
      } else {
        console.error("Unable to get Cart access token status:", result.message);
      }
    } catch (error) {
      console.error("Error checking cart access token status:", error);
    }
  }

  /** 
   * @event submittedProductFormInCart
   * @description This event sends either a PUT or DELETE request to the server based on the button clicked in a specific product form (item) in the cart.
   * @listens form.product-form#submit
   * @param {Event} e - The submit event
   * @fires fetch
   * @fires alert
   * @fires window.location.reload
  */

  //* cart can have multiple product forms, so add event listener to each
  const productForms = document.querySelectorAll(".product-form");
  // Loop through each product form in the cart
  productForms.forEach((form) => { //multiple product forms, so add event listener to each
    form.addEventListener("submit", async (e) => { //* event listener for a product form
      e.preventDefault();

      const buttonSubmitChosen = e.submitter; // get the button that was submitted

      const productId = buttonSubmitChosen.dataset.productId; // data-product-id attribute of the button
      //* determine if the button clicked was the "update" or "remove" button. Then send the appropriate request to the server.
      if (buttonSubmitChosen.classList.contains("update-cart")) { // if update button was submitted
        const quantity = parseInt(document.querySelector(`#quantity-${productId}`).value);

        try {
          const response = await fetch("/cart/update", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ productId, quantity }),
          });
          const result = await response.json(); 

          if (response.status === 200) {
            window.location.reload();
          } else {
            alert("Unable to update item: " + result.message);
          }
        } catch (error) {
          console.error("Error updating item:", error);
        }
      }
      else if (buttonSubmitChosen.classList.contains("remove-from-cart")) { // otherwise if remove button was submitted

        try {
          const response = await fetch("/cart/remove", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ productId }),
          });
          const result = await response.json();

          if (response.status === 200) {
            window.location.reload();
          } else {
            alert("Error removing item: " + result.message);
          }
        } catch (error) {
          alert("Error removing item: " + error);
        }
      }
    });
  });


  /**
   * Add an event listener to the "clear cart" button to clear all items from the cart.
   * @event clickedClearCart
   * @description This event listener sends a DELETE request to the server to clear all items from the cart. 
   * It clears the cart access token data and reloads the page to reflect the changes. 
   * This is not a submit event but a click event.
   * @listens button.clear-cart#click
   */

  if (document.querySelector(".clear-cart")) { // check if the button exists first (because won't exist on checkout page)
    document.querySelector(".clear-cart").addEventListener("click", async (e) => {
      e.preventDefault();

      try {
        const response = await fetch("/cart/clear", {
          method: "DELETE",
        });
        const result = await response.json();

        if (response.status === 200) {
          alert("Cart cleared successfully!");
          window.location.reload(); // Reload the page to update screen after clearing cart
        } else {
          alert("Error clearing cart: " + result.message);
        }
      } catch (error) {
        alert("Error clearing cart: " + error);
      }
    });
  }


  /**
   * Add an event listener to the "checkout" button to proceed to the checkout page.
   * @event clickedCheckoutCart
   * @description This event listener redirects the user to the checkout page. 
   * The cart data is stored in the access token, so this is not a form submission but a redirection.
   * @listens button.checkout-cart#click
   */
  document.querySelector(".checkout-cart")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "/checkout"; // Redirect to checkout page
  });




  // Check the token status when the page loads
  checkTokenStatus();
});
