// checkout controller
require("dotenv").config();
// for Luxon date-time library
const { DateTime } = require('luxon');
// import send function from mailer.js
const { send } = require("../utils/mailer.js");
// import product model
const { Product, Visitor } = require("../models/index.js");

// for GET / route
exports.checkoutPage = async (req, res) => {
    try {
        let cartData = req.cartData;

        //make sure newest fields from database are in cart data
        cartData = await updateCart(cartData);

        req.session.cart = cartData;

        if (cartData.length === 0) {
            return res.redirect("/cart"); // Redirect if cart is empty
        }

        res.render("shopping/checkout", {
            cartData,
            siteName: "Worst Buy",
        });
    } catch (error) {
        console.error("Error rendering checkout page: ", error);
        return res.status(500).json({ message: "Error rendering checkout page." });
    }
}

// for POST / route
exports.checkout = async (req, res) => {
    try {
        const checkoutData = req.body.data;
        const paymentData = req.body.paymentInfo;
        const cartData = req.cartData;


        // checkout process

        // Check if cart is empty
        if (cartData.length === 0) {
            return res.status(400).json({ message: "Cart is empty!" });
        }

        // Calculate total price for checkout; sum is accumulated by multiplying quantity and price of each item and updating the sum
        const totalPrice = cartData.reduce(
            (sum, item) => sum + item.quantity * parseFloat(item.price),
            0
        );

        //get delivery dates and find the most future date
        //* get most future delivery date from all products in cart
        const deliveryDates = cartData.map(item => item.delivery_date);

        let deliveryDate = deliveryDates.reduce((latest, current) =>
            current > latest ? current : latest
        );

        // get time zone from database using ip from session

        const ip = req.session.ip;
        console.log("IP from session: ", ip);
        const you = await Visitor.findByPk(ip);
        
        if (!you) {
            console.error("Checkout user IP was not found in database. Checkout ABORTED");
            return res.status(400).json({ message: "Your timezone was not found in database. Checkout ABORTED" });
        }

        const timezone = you.timezone;

        deliveryDate = new Date(deliveryDate); // Convert delivery date to date object from string

        //* convert delivery date to local date time
        deliveryDate = toLocalDatetime(deliveryDate, timezone);



        //* Process the order (which includes checking stock and updating the database)
        const orderResult = await processOrder(cartData);

        //* Check if the order was successful
        if (!orderResult.success) {
            let updatedCartData = orderResult.cartData; //retrieve the cart data (only changed if stock was insufficient for one or more products)
            //make sure cart data reflects current state of database
            updatedCartData = await updateCart(updatedCartData);

            req.session.cart = updatedCartData; // Update the cart data in the session

            console.error(orderResult.message);
            return res.status(400).json({ message: orderResult.message });
        }

        // Log the successful result of the order processing
        console.log(orderResult.message);

        //* Clear the cart after successful checkout
        req.session.cart = [];

        // Prepare email data
        const emailData = {
            sender: process.env.EMAIL_USER,
            to: [checkoutData.email],
            subject: "Worst Buy Checkout Successful!",
            htmlContent: `
              <h1>Your checkout was successful!</h1>
              <p>Total price: $${totalPrice.toFixed(2)}</p>
              <h2>Order details:</h2>
              <ul>
                ${cartData
                    .map(
                        (item) => `
                  <li>${item.name} x${item.quantity} - $${(
                                item.quantity * parseFloat(item.price)
                            ).toFixed(2)}</li>
                `
                    )
                    .join("")}
              </ul>
              <h2>Shipping Information</h2>
              <p>
              Name: ${checkoutData.name}
              Address: ${checkoutData.address}
              City: ${checkoutData.city}
              State: ${checkoutData.state}
              Zip: ${checkoutData.zip}
              Shipping method: ${checkoutData["shipping-method"]}
              Payment method: ${paymentData.method}
              Total Price: $${totalPrice.toFixed(2)}
              </p>

              <strong> Your order is expected to arrive by ${deliveryDate}.</strong>
            `,
        };

        // Send the email using the email controller
        await send(emailData);
        console.log("Email sent successfully");

        res.status(200).json({
            message: "Checkout successful!",
            price: totalPrice.toFixed(2),
            cartData,
            checkoutData,
            paymentData,
            deliveryDate,
        });
    } catch (error) {
        console.error("ERROR DURING CHECKOUT: ", error);
        return res.status(500).json({ message: "Error during checkout. Purchase cancelled." });
    }
}

//* utility function to update cart data with the latest fields from the database
async function updateCart(cartData) {
    try {
        let updatedCartData = [];
        // Refresh the cart data prices with the latest sale_price from the database
        for (const item of cartData) {
            const product = await Product.findOne({ where: { id: item.productId } });

            if (product) {
                if (product.stock == 0) {
                    console.log(
                        `Product ${item.name} stock is 0. Removing from cart data.`
                    );
                    continue;
                }
                if (product.stock < item.quantity) {
                    console.log(
                        `Product ${item.name
                        } stock is less than quantity in cart. Removing ${item.quantity - product.stock
                        } from cart data.`
                    );
                    //remove the quantity that is more than stock
                    item.quantity = product.stock;
                }
                // update all fields
                item.name = product.name;
                item.price = product.sale_price;
                item.image_path = product.image_path;
                item.delivery_date = product.delivery_date;
                // push the updated item to the updated cart data
                updatedCartData.push(item);
            } else {
                console.log(
                    `Product ${item.name} not found in database. Removing from cart data.`
                );
                // do not push the item to the updated cart data
            }
        }
        console.log("Cart Data updated successfully (updateCart)");
        return updatedCartData;
    } catch (error) {
        throw new error("Error updating prices in cart data: (updateCart) ", error);
    }
}

//* utility function to convert dateobj -> luxon datetime obj (with input timezone) -> datetime string
function toLocalDatetime(date, timezone) {
    try {
        console.log(" date obj before conversion to luxon obj with timezone input: ", date);
        console.log("Timezone input: ", timezone);

        const originalDate = date;

        // convert to luxon DateTime object that has the input timezone set
        date = DateTime.fromJSDate(date, { zone: timezone });
        console.log(`datetime in ${timezone}: ${date}. Original datetime: ${originalDate.toISOString()}`);

        // Convert the date to a string in the format /m/d at about h:MM XM 
        date = date.toFormat("M/d 'at about' h:mm a");

        console.log("Delivery date formatted for email: ", date);
        return date;
    } catch (error) {
        console.error("Error converting date to local datetime: ", error);
        throw new Error("Error converting date to local datetime: ", error);
    }
}

//* utility function for verifying integrity of cart items and their corresponding status in the database
async function processOrder(cartData) {
    try {

        //* Get the product IDs from the cart data to retrieve their respective products from the database
        const productIds = cartData.map((item) => item.productId);

        //* Get all products from db that are in the cart
        const products = await Product.findAll({ where: { id: productIds } });

        // check if all products in cart were found in the database
        for (const productId of productIds) {
            if (!products.some((product) => product.id === parseInt(productId))) {
                console.error(`Product ID ${productId} not found in database.`);
                return {
                    message: "One or more products in cart not found in database. Checkout ABORTED",
                    success: false,
                    cartData,
                };
            }
        }

        //reorder cart data to match the order of products in the database
        // Sort products by their IDs in ascending order
        products.sort((a, b) => a.id - b.id);

        // Sort cartData by their productId in ascending order
        cartData.sort((a, b) => parseInt(a.productId) - parseInt(b.productId));

        for (let i = 0; i < cartData.length; i++) {
            console.log(`Cart item ${i}: ${cartData[i].name} x${cartData[i].quantity}`);
        }
        for (let i = 0; i < products.length; i++) {
            console.log(`Product ${i}: ${products[i].name} Stock:${products[i].stock}`);
        }

        let sufficientStock = true;
        let msg = "";
        //* verify if the stock of each product in the cart is sufficient for the quantity to purchase
        //* this is where we use the parallel arrays of products in db and quantities in cart
        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            // check if the stock of this item is less than the quantity to purchase
            if (product.stock < cartData[i].quantity) {
                console.error(
                    `Insufficient stock for product ${product.name}. Stock: ${product.stock}, Quantity: ${cartData[i].quantity}`
                );
                msg = msg + `Stock is now insufficient for product ${product.name}. \n`;
                sufficientStock = false;
            }
        }

        if (!sufficientStock) {
            console.error(
                "One or more products have insufficient stock. Checkout ABORTED"
            );
            return { message: msg, success: false, cartData };
        }

        //* loop through all products used in checkout in db and update their stocks to account for the quantity purchased
        //* also update the bought_count of each product, which is the total amount of the product bought by all customers
        for (let i = 0; i < products.length; i++) {
            const product = products[i]; // Get the product
            const updatedStock = product.stock - cartData[i].quantity; // Calculate the updated stock
            const updatedBoughtCount = product.bought_count + cartData[i].quantity; // Calculate the updated amount this product has been bought by all customers

            console.log(
                `Updating stock for product ID ${product.id}. Current stock: ${product.stock}, Quantity to remove: ${cartData[i].quantity}, Updated stock: ${updatedStock}`
            );
            // Update the stock of the product in the database
            await Product.prototype.modifyProduct(product.id, {
                stock: updatedStock,
                bought_count: updatedBoughtCount,
            });
        }

        // Return the object that contains the message and the result flag
        const message = "Products in database updated to account for your order!";
        return { message, success: true };
    } catch (error) {
        console.error("Error processing order:", error);
        return {
            message: "Error processing order. Checkout ABORTED",
            success: false,
            cartData,
        };
    }
}