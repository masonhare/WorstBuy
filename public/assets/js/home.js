/**
 * @module root
 * @description Client-side JavaScript for the root page (home page).
 */
document.addEventListener('DOMContentLoaded', () => {


    //* Utility Function to update any product slider position (for sale AND hot products)
    function updateProductSliderPos(slider, products, currentSlide) {
        // Get the computed style of the first product
        const style = window.getComputedStyle(products[currentSlide]);

        // Get the marginLeft and marginRight values, removing the 'px' suffix
        const gap = parseFloat(style.marginLeft) + parseFloat(style.marginRight); // Get the gap between products

        // Get the width of a product plus the gap
        const productWidth = products[currentSlide].clientWidth + gap;

        // Calculate the offset with account for the gap
        const offset = currentSlide * productWidth;

        // Move the slider
        slider.style.transform = `translateX(-${offset}px)`;
    }


    //*on sale slider functionality
    const saleProductSlider = document.getElementById("sale-product-slider");
    const saleProductSliderPrevBtn = document.getElementById("sale-product-slider-prev-btn");
    const saleProductSliderNextBtn = document.getElementById("sale-product-slider-next-btn");

    let saleProductCurrentSlide = 0; // Tracks the current slide
    //get sale product slider child class which is product-in-slider
    const saleProducts = saleProductSlider.querySelectorAll(".product-in-slider");
    const saleProductCount = saleProducts.length; // Number of products

    //logic to gray out the prev and next buttons when the slider is at the beginning or end
    function updateSaleProductNavBtns() {
        if (saleProductCurrentSlide >= saleProductCount - 4) {
            saleProductSliderNextBtn.querySelector(".img").classList.add("disabled");
        }
        else {
            saleProductSliderNextBtn.querySelector(".img").classList.remove("disabled");
        }
        if (saleProductCurrentSlide === 0) {
            console
            saleProductSliderPrevBtn.querySelector(".img").classList.add("disabled");
        }
        else {
            console.log(``);
            saleProductSliderPrevBtn.querySelector(".img").classList.remove("disabled");
        }
    }

    updateSaleProductNavBtns(); // Call the function on page load to set up correct button states

    //* Event listeners for sale product slider prev and next buttons
    saleProductSliderPrevBtn.addEventListener("click", () => {
        if (saleProductCurrentSlide != 0) {
            saleProductCurrentSlide -= 1;
            updateProductSliderPos(saleProductSlider, saleProducts, saleProductCurrentSlide);
            updateSaleProductNavBtns();
            return;
        }

    });

    saleProductSliderNextBtn.addEventListener("click", () => {
        if (saleProductCurrentSlide != saleProductCount - 1 && saleProductCurrentSlide < saleProductCount - 4) { // Subtract to account for the number of products visible at a time
            saleProductCurrentSlide += 1;
            updateProductSliderPos(saleProductSlider, saleProducts, saleProductCurrentSlide);
            updateSaleProductNavBtns();
            return;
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
            } else if(response.status === 499){
                //redirect to session expired page
                window.location.href = "/session_expired";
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

    //logic to gray out the prev and next buttons when the slider is at the beginning or end
    function updateHotProductNavBtns() {
        if (hotProductCurrentSlide >= hotProductCount - 4) {
            hotProductSliderNextBtn.querySelector(".img").classList.add("disabled");
        }
        else {
            hotProductSliderNextBtn.querySelector(".img").classList.remove("disabled");
        }
        if (hotProductCurrentSlide === 0) {
            hotProductSliderPrevBtn.querySelector(".img").classList.add("disabled");
        }
        else {
            hotProductSliderPrevBtn.querySelector(".img").classList.remove("disabled");
        }
    }

    updateHotProductNavBtns(); // Call the function on page load to set up correct button states

    //* Event listeners for hot product slider prev and next buttons
    hotProductSliderPrevBtn.addEventListener("click", () => {
        if (hotProductCurrentSlide != 0) {
            hotProductCurrentSlide -= 1;
            updateProductSliderPos(hotProductSlider, hotProducts, hotProductCurrentSlide);
            updateHotProductNavBtns();
            return;
        }

    });

    hotProductSliderNextBtn.addEventListener("click", () => {
        if (hotProductCurrentSlide != hotProductCount - 1 && hotProductCurrentSlide < hotProductCount - 4) { // Subtract to account for the number of products visible at a time
            hotProductCurrentSlide += 1;
            updateProductSliderPos(hotProductSlider, hotProducts, hotProductCurrentSlide);
            updateHotProductNavBtns();
            return;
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
            } else if(response.status === 499){
                //redirect to session expired page
                window.location.href = "/session_expired";
            } else {
                console.log("ERR: " + result.message);
                alert("ERR: " + result.message);
            }
        });
    });






});
