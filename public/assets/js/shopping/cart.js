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

      // Disable the button to prevent spamming
      buttonSubmitChosen.disabled = true;
      const originalButtonText = buttonSubmitChosen.textContent; // Store the original button text
      buttonSubmitChosen.textContent = "Please wait..."; // Change button text to indicate processing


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
        } finally {
          // Re-enable the button after request completes or fails
          buttonSubmitChosen.disabled = false;
          buttonSubmitChosen.textContent = originalButtonText; // Reset button text
          //reload the page
          window.location.reload();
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
        } finally {
          // Re-enable the button after request completes or fails
          buttonSubmitChosen.disabled = false;
          buttonSubmitChosen.textContent = originalButtonText; // Reset button text
          //reload the page
          window.location.reload();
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

  const clearCartButton = document.querySelector(".clear-cart-button");
  if (clearCartButton) { // check if the button exists first
    console.log('Clear cart button Event listener attached')
    clearCartButton.addEventListener("click", async (e) => {
      e.preventDefault(); // Prevent the form submission if the button is in a form
      console.log('Clear cart Button clicked');
      // disable the button to prevent spamming
      clearCartButton.disabled = true;
      const originalButtonText = clearCartButton.textContent; // Store the original button text
      clearCartButton.textContent = "Please wait...";

      try {

        const response = await fetch("/cart/clear", {
          method: "DELETE",
        });
        
        console.warn("delete request to clear cart sent from cart.js");
        
        const result = await response.json();

        if (response.status === 200) {
          console.log("Cart cleared: " + result.message);
          alert("Success: " + result.message);
        } else {
          alert("Error clearing cart: " + result.message);
        }
      } catch (error) {
        alert("Error clearing cart: " + error);
      } finally {
        // Re-enable the button after request completes or fails
        clearCartButton.disabled = false;
        clearCartButton.textContent = originalButtonText; // Reset button text
        //reload the page
        window.location.reload();


      }
    });
  }





  //******* Check the token status when the page loads
  checkTokenStatus();
});
