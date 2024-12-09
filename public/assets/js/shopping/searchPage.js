
/** 
 * @module shop
 * @description Client-side JavaScript for handling the shop page functionality, including adding products to the cart 
 * and adding, editing, and deleting products from the store if the user is an admin.
*/
document.addEventListener("DOMContentLoaded", () => {


  //* utility function to validate the sale price. If its greater than or equal to the retail price, return false and display an error message on ejs
  function validateSalePrice(retailPrice, salePrice) {
    // convert the prices to strings

    // case where no sale price or sale price is the same as retail price. (Not on sale, valid input)
    const noSale = !salePrice || parseFloat(salePrice) === parseFloat(retailPrice);
    if (noSale) {
      return 0;
    }

    // parse the prices to float for correct comparison
    const salePriceF = parseFloat(salePrice);
    const retailPriceF = parseFloat(retailPrice);

    // case where sale price is less than or equal to the retail price. (Valid input)
    if (salePriceF <= retailPriceF) {
      return 1;
    }
    // case where sale price is greater than the retail price. (Invalid input)
    return 2;
  }

  /**
   * Handles the submission of the "Add Product" form and sends the product details to the server.
   * @event submittedAddProduct
   * @description This event listener sends the product details (to be added to shop) to the server when the form is submitted.
   * @param {Event} e - The submit event.
   */
  if (document.querySelector(".add-product-form") !== null) { // Check if the form exists because only admins can see it
    const addProductForms = document.querySelector(".add-product-form");

    addProductForms.addEventListener("submit", async (e) => {
      e.preventDefault();

      const newProductId = document.querySelector(".new-product-id-input").value;
      const newProductName = document.querySelector(".new-product-name-input").value;
      const newProductPrice = document.querySelector(".new-product-price-input").value;
      let newProductSalePrice = document.querySelector(".new-product-sale-price-input").value;
      const newProductDescription = document.querySelector(".new-product-description-input").value;
      const newProductStock = document.querySelector(".new-product-stock-input").value;
      const newProductImage = document.querySelector(".new-product-image-input").files[0];
      let newProductDeliveryDate = document.querySelector(".new-product-delivery-date-input").value;

      // get form error message
      const errorMessage = document.getElementById('new-product-form-error');

      //convert the delivery date to a Date object
      newProductDeliveryDate = new Date(newProductDeliveryDate); 

      //verify the delivery date is in the future

      //get the current date
      const currentDate = new Date();
      //check if the delivery date is in the past
      if (newProductDeliveryDate < currentDate) {
        console.log("ERROR: Delivery date must be in the future.");
        errorMessage.textContent = "ERROR: Delivery date must be in the future.";
        errorMessage.classList.add('show');
        return;
      }


      //validate the sale price
      const priceValidationResult = validateSalePrice(newProductPrice, newProductSalePrice);

      switch (priceValidationResult) {
        case 0: {
          errorMessage.classList.remove('show');
          break; // prevent switch case fall through
        }
        case 1: {
          errorMessage.classList.remove('show');
          break;
        }
        case 2: {
          //add class of error message with visible
          errorMessage.textContent = "ERROR: Sale price must be less than or equal to retail price.";
          errorMessage.classList.add('show');
          return;
        }
        default: {
          errorMessage.textContent = "ERROR: Sale price validation failed.";
          errorMessage.classList.add('show');
          return;
        }
      }


      // Create FormData object to hold the form data
      const formData = new FormData();
      formData.append("product_id", newProductId);
      formData.append("name", newProductName);
      formData.append("price", newProductPrice);
      formData.append("sale_price", newProductSalePrice);
      formData.append("description", newProductDescription);
      formData.append("stock", newProductStock);
      formData.append("productImage", newProductImage); // Add the image file
      formData.append("delivery_date", newProductDeliveryDate);

      const response = await fetch("/admin/add_product", {
        method: "POST",
        body: formData, // Send FormData directly
      });

      const result = await response.json();

      if (response.status === 200) {
        console.log("SUCCESS: Product added to shop!");
        //redirect to the shop page
        window.location.reload();
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else {
        errorMessage.textContent = "Failed to add product: " + result.message;
        errorMessage.classList.add('show');
      }
    });
  }

  /**
   * Handles the submission of the "Edit Product" form and sends the updated product details to the server.
   * @event submittedEditProduct
   * @description This event listener sends the updated product details to the server when the form is submitted.
   * @param {Event} e - The submit event.
   */
  if (document.querySelector(".edit-product-form") !== null) { // Check if the form exists because only admins can see it
    const editProductForms = document.querySelectorAll(".edit-product-form");


    editProductForms.forEach((form) => { //multiple edit forms, so add event listener to each
      form.addEventListener("submit", async (e) => { //* event listener for a edit product form
        e.preventDefault();

        const productId = form.querySelector(".current-product-id").value; // Original ID
        const newProductId = form.querySelector(".updated-product-id").value; // New ID
        const productName = form.querySelector(".edit-product-name-input").value;
        const productPrice = form.querySelector(".edit-product-price-input").value;
        let productSalePrice = form.querySelector(".edit-product-sale-price-input").value;
        const productDescription = form.querySelector(".edit-product-description-input").value;
        const productStock = form.querySelector(".edit-product-stock-input").value;
        const productImage = form.querySelector("input[type='file']").files[0]; // Get new image if uploaded
        let productDeliveryDate = form.querySelector(".edit-product-delivery-date-input").value;

        // get form error message
        const errorMessage = document.getElementById('edit-product-form-error-' + productId);

        //convert the delivery date to a Date object
        productDeliveryDate = new Date(productDeliveryDate);

        //get the current date
        const currentDate = new Date();
        
        //check if the delivery date is in the past
        if (productDeliveryDate < currentDate) {
          console.log("ERROR: Delivery date must be in the future.");
          errorMessage.textContent = "ERROR: Delivery date must be in the future.";
          errorMessage.classList.add('show');
          return;
        }

        //validate the sale price
        const priceValidationResult = validateSalePrice(productPrice, productSalePrice);

        switch (priceValidationResult) {
          case 0: {
            errorMessage.classList.remove('show');
            break; // prevent switch case fall through
          }
          case 1: {
            errorMessage.classList.remove('show');
            break;
          }
          case 2: {
            //add class of error message with visible
            errorMessage.textContent = "ERROR: Sale price must be less than or equal to retail price.";
            errorMessage.classList.add('show');
            return;
          }
          default: {
            errorMessage.textContent = "ERROR: Sale price validation failed.";
            errorMessage.classList.add('show');
            return;
          }
        }

        // Create FormData object for multipart/form-data request that multer can parse
        const formData = new FormData();
        formData.append("product_id", productId); // ID you're updating
        formData.append("new_id", newProductId); // New ID to set
        formData.append("name", productName);
        formData.append("price", productPrice);
        formData.append("sale_price", productSalePrice);
        formData.append("description", productDescription);
        formData.append("stock", productStock);
        formData.append("productImage", productImage); // Include new image if available to be used by multer
        formData.append("delivery_date", productDeliveryDate);

        const response = await fetch("/admin/edit_product", {
          method: "PUT",
          body: formData, // Send FormData directly
        });

        const result = await response.json(); // Parse the JSON response

        if (response.status === 200) {
          console.log("SUCCESS: Product updated!");
          window.location.reload(); // Reload to see the updated product
        } else if(response.status === 499){
          //redirect to session expired page
          window.location.href = "/session_expired";
        } else {
          errorMessage.textContent = "Failed to update product: " + result.message;
          errorMessage.classList.add('show');
        }
      });
    });
  }

  /**
   * Handles the submission of the "Delete Product" form and sends a request to delete the product.
   * @event submittedDeleteProduct
   * @description This event listener sends a DELETE request to the server to delete a product from the shop.
   * @param {Event} e - The submit event.
   */
  if (document.querySelector(".delete-product-form") !== null) { // Check if the form exists
    const deleteProductForms = document.querySelectorAll(".delete-product-form");

    deleteProductForms.forEach((form) => { //multiple delete forms, so add event listener to each
      form.addEventListener("submit", async (e) => { //* event listener for a delete product form
        e.preventDefault();

        const productId = form.querySelector(".delete-product-button").value;

        const errorMessage = document.getElementById('delete-product-form-error-' + productId);

        const response = await fetch("/admin/delete_product", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product_id: productId,
          }),
        });

        const result = await response.json();

        if (response.status === 200) {
          console.log("SUCCESS: Product deleted!");
          window.location.reload(); // Reload to see the updated list
        } else if(response.status === 499){
          //redirect to session expired page
          window.location.href = "/session_expired";
        } else {
          errorMessage.textContent = "Failed to delete product: " + result.message;
          errorMessage.classList.add('show');
        }
      });
    });
  }

  /**
   * Handles the "Add to Cart" button click and sends the product to the cart.
   * @event submittedAddToCart
   * @description This event listener sends the product details to the server to add it to the cart.
   * @param {Event} e - The click event.
   */

  // querySelectorAll returns all elements that match the selector, so we get all add to cart forms
  const addToCartForms = document.querySelectorAll(".add-to-cart-form");
  // Loop through each add to cart form
  addToCartForms.forEach((form) => { //multiple add to cart forms, so add event listener to each
    form.addEventListener("submit", async (e) => { //* event listener for a add to cart form
      e.preventDefault(); // Prevent form submission so it listens to this code instead of the form submission

      const button = form.querySelector(".add-to-cart-button"); // return the add to cart button from the current form in the loop
      //* get the product details from the add to cart button's data attributes
      const productId = button.dataset.productId; // Get the product ID from the button
      const name = button.dataset.name; // Get the product name from the button
      const quantity = parseInt(document.querySelector(`#quantity-${productId}`).value);
      const price = parseFloat(button.dataset.price);
      const image_path = button.dataset.image_path;
      const delivery_date = button.dataset.delivery_date;

      const errorMessage = document.getElementById('add-to-cart-form-error-' + productId);

      const response = await fetch("/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId, name, quantity, price, image_path, delivery_date }),
      });

      const result = await response.json();

      if (response.status === 200) {
        console.log("SUCCESS: " + result.message);
        window.location.reload(); // Reload the page to update the cart
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else {
        errorMessage.textContent = "Failed to add product to cart: " + result.message;
        errorMessage.classList.add('show');
      }
    });
  });



});
