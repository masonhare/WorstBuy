/**
 * @module root
 * @description Client-side JavaScript for the root page (home page).
 */
document.addEventListener('DOMContentLoaded', () => {

    //* utility Function to update any product slider position (for sale AND hot products)
    function updateProductSliderPos(slider, products, currentSlide) {
        const productWidth = products[currentSlide].clientWidth + 43.33; // Get the width of a product plus the gap
        const offset = currentSlide * (productWidth); // Calculate the offset with account for gap
        slider.style.transform = `translateX(-${offset}px)`; // Move the slider
    }


    //*on sale slider functionality
    const saleProductSlider = document.getElementById("sale-product-slider");
    const saleProductSliderPrevBtn = document.getElementById("sale-product-slider-prev-btn");
    const saleProductSliderNextBtn = document.getElementById("sale-product-slider-next-btn");

    let saleProductCurrentSlide = 0; // Tracks the current slide
    //get sale product slider child class which is product-in-slider
    const saleProducts = saleProductSlider.querySelectorAll(".product-in-slider");
    const saleProductCount = saleProducts.length; // Number of products

    //* Event listeners for sale product slider prev and next buttons
    saleProductSliderPrevBtn.addEventListener("click", () => {
        if (saleProductCurrentSlide != 0) {
            saleProductCurrentSlide--;
            updateProductSliderPos(saleProductSlider, saleProducts, saleProductCurrentSlide);
        }

    });

    saleProductSliderNextBtn.addEventListener("click", () => {
        if (saleProductCurrentSlide != saleProductCount - 1 && saleProductCurrentSlide < saleProductCount - 4) { // Subtract to account for the number of products visible at a time
            saleProductCurrentSlide++;
            updateProductSliderPos(saleProductSlider, saleProducts, saleProductCurrentSlide);
        }
    });

    // get all add to cart buttons from sale products slider
    const saleProductAddToCartBtns = saleProductSlider.querySelectorAll(".add-to-cart-btn");
    // Loop through each add to cart form
    saleProductAddToCartBtns.forEach((btn) => { //multiple add to cart buttons, so add event listener to each
        btn.addEventListener("click", async (e) => { //* event listener for a add to cart form
            e.preventDefault(); // Prevent form submission so it listens to this code instead of the form submission
            console.log("Add to cart button clicked");
            //* get the product details from the add to cart button's data attributes
            const productId = btn.dataset.productId; // Get the product ID from the button
            const name = btn.dataset.name; // Get the product name from the button
            const price = parseFloat(btn.dataset.price);
            const image_path = btn.dataset.image_path;

            const response = await fetch("/cart/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ productId, name, quantity: 1, price, image_path }),
            });

            const result = await response.json();

            if (response.status === 200) {
                console.log("SUCCESS: " + result.message);
                window.location.reload(); // Reload the page to update the cart
            } else {
                console.log("ERR: " + result.message);
                alert("ERR: " + result.message);
            }
        });
    });


    
    //*hot product slider functionality

    const hotProductSlider = document.getElementById("hot-product-slider");
    const hotProductSliderPrevBtn = document.getElementById("hot-product-slider-prev-btn");
    const hotProductSliderNextBtn = document.getElementById("hot-product-slider-next-btn");

    let hotProductCurrentSlide = 0; // Tracks the current slide
    //get hot product slider child class which is product-in-slider
    const hotProducts = hotProductSlider.querySelectorAll(".product-in-slider");
    const hotProductCount = hotProducts.length; // Number of products

    //* Event listeners for hot product slider prev and next buttons
    hotProductSliderPrevBtn.addEventListener("click", () => {
        if (hotProductCurrentSlide != 0) {
            hotProductCurrentSlide--;
            updateProductSliderPos(hotProductSlider, hotProducts, hotProductCurrentSlide);
        }

    });

    hotProductSliderNextBtn.addEventListener("click", () => {
        if (hotProductCurrentSlide != hotProductCount - 1 && hotProductCurrentSlide < hotProductCount - 4) { // Subtract to account for the number of products visible at a time
            hotProductCurrentSlide++;
            updateProductSliderPos(hotProductSlider, hotProducts, hotProductCurrentSlide);
        }
    });

    // get all add to cart buttons from hot products slider
    const hotProductAddToCartBtns = hotProductSlider.querySelectorAll(".add-to-cart-btn");
    // Loop through each add to cart form

    hotProductAddToCartBtns.forEach((btn) => { //multiple add to cart buttons, so add event listener to each
        btn.addEventListener("click", async (e) => { //* event listener for a add to cart form
            e.preventDefault(); // Prevent form submission so it listens to this code instead of the form submission
            console.log("Add to cart button clicked");
            //* get the product details from the add to cart button's data attributes
            const productId = btn.dataset.productId; // Get the product ID from the button
            const name = btn.dataset.name; // Get the product name from the button
            const price = parseFloat(btn.dataset.price);
            const image_path = btn.dataset.image_path;

            const response = await fetch("/cart/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ productId, name, quantity: 1, price, image_path }),
            });

            const result = await response.json();

            if (response.status === 200) {
                console.log("SUCCESS: " + result.message);
                window.location.reload(); // Reload the page to update the cart
            } else {
                console.log("ERR: " + result.message);
                alert("ERR: " + result.message);
            }
        });
    });






});
