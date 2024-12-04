// cart controller
// Import the Product and user model
const { Product, User } = require("../models/index.js");

//* utility function to update cart data with the latest fields from the database
async function updateCart(cartData) {
    try {
        let updatedCartData = [];
        // Refresh the cart data prices with the latest sale_price from the database
        for (const item of cartData) {
            const product = await Product.findOne({ where: { id: item.productId } });

            if (product) {
                if (product.stock == 0) {
                    console.log(`Product ${item.name} stock is 0. Removing from cart data.`);
                    continue;
                }
                if (product.stock < item.quantity) {
                    console.log(`Product ${item.name} stock is less than quantity in cart. Removing from cart data.`);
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

            }
            else {
                console.log(`Product ${item.name} not found in database. Removing from cart data.`);
                // do not push the item to the updated cart data
            }
        }
        console.log("Cart Data updated successfully (updateCart)");
        return updatedCartData;
    } catch (error) {
        throw new error("Error updating prices in cart data: (updateCart) ", error);
    }
}


// for GET / route
exports.cartPage = async (req, res) => {
    try {
        let cartData = req.cartData;

        // update cart data with the latest fields from the database
        cartData = await updateCart(cartData);

        // update the session cart data with the updated cart data
        req.session.cart = cartData;

        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cartData.reduce((sum, item) => sum + item.quantity * parseFloat(item.price), 0);
        const loggedIn = req.isLoggedIn;

        let you;

        if (loggedIn) {
            const email = req.userData.email;
            you = await User.findOne({ where: { email } });
        }

        res.render("shopping/cart", {
            siteName: "Worst Buy",
            cartData,
            totalPrice,
            you, // (header.ejs)
            loggedIn, // (header.ejs)
            totalItems, // (header.ejs)
        });
    } catch (error) {
        console.error("Error getting cart data: ", error);
        res.status(400).json({ message: "Error getting cart data: " + error });
    }
}

// for POST /add route
exports.add = async (req, res) => {
    try {
        const { productId, name, quantity, price, image_path, delivery_date } = req.body;
        const floatPrice = parseFloat(price);
        let cartData = req.cartData || [];

        const existingItem = cartData.find((item) => item.productId === productId); // Check if item already exists in cart

        // find the corresponding product in the database to get its stock
        const product = await Product.findOne({ where: { id: productId } });
        if (!product) {
            console.error("Product to add to cart does not exist in database anymore! (productId: ", productId, ")");
            return res.status(400).json({ message: "Product does not exist in database anymore!" });
        }
        const stock = product.stock;

        // Check if item already exists in cart
        if (existingItem) {
            const updatedQuantity = existingItem.quantity + quantity; //calculate sum of item quantity in cart and new quantity to add
            console.log("Stock: ", stock, " UpdatedQuantity: ", updatedQuantity);
            // Check if updated quantity exceeds stock
            if (updatedQuantity > stock) {
                return res.status(400).json({ message: "Can't add to cart: The quantity of this item in the cart would exceed the stock!" });
            }
            existingItem.quantity = updatedQuantity; //just update quantity field of existing item in cart array
        }
        // If item does not exist in cart
        else {
            // Check if quantity exceeds stock
            if (quantity > stock) {
                return res.status(400).json({ message: "Can't add to cart: The quantity of this item in the cart would exceed the stock!" });
            }
            cartData.push({ productId, name, quantity, price: floatPrice, image_path, delivery_date }); //* removed stock field
        }

        req.session.cart = cartData; //update the session cart data with the updated cart data

        console.log("Item added to cart successfully");
        res.status(200).json({ message: "Item added to cart successfully", cartData });
    } catch (err) {
        console.error("Error adding item to cart: ", err);
        res.status(400).json({ message: "Error adding item to cart: " + err });
    }
}

// for PUT /update route
exports.update = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        let cartData = req.cartData || [];

        // find the corresponding product in the database to get its stock
        const product = await Product.findOne({ where: { id: productId } });
        if (!product) {
            console.error("Product in cart to update quantity for does not exist in database anymore! (productId: ", productId, ")");
            return res.status(400).json({ message: "Product in cart does not exist in database anymore!" });
        }
        const stock = product.stock;


        console.log("Quantity: ", quantity, " Stock: ", stock);
        if (quantity > stock) {
            return res.status(400).json({ message: "Quantity to update to exceeds stock" });
        }


        const existingItem = cartData.find((item) => item.productId === productId);
        if (existingItem) {
            console.log(`Updating quantity of item with productId: ${productId} to ${quantity}`);
            existingItem.quantity = quantity;
        }
        else {
            console.error("Item to update quantity for does not exist in cart! (productId: ", productId, ")");
            return res.status(400).json({ message: "Item to update quantity for does not exist in cart!" });
        }

        req.session.cart = cartData; //update the session cart data with the updated cart data

        console.log("Cart updated successfully (/cart/update)");
        res.status(200).json({ message: "Cart updated successfully", cartData });
    } catch (err) {
        console.error("Error updating cart: ", err);
        res.status(400).json({ message: "Error updating cart: " + err });
    }
}

// for DELETE /remove route
exports.remove = (req, res) => {
    try {
        const { productId } = req.body;
        let cartData = req.cartData || [];

        cartData = cartData.filter((item) => item.productId != productId); //remove item from cartData array

        req.session.cart = cartData; //update the session cart data with the updated cart data

        console.log("Item removed from cart successfully (/cart/remove)");
        res.status(200).json({ message: "Item removed from cart successfully", cartData });
    } catch (err) {
        console.error("Error removing item from cart: ", err);
        res.status(400).json({ message: "Error removing item from cart: " + err });
    }
}

// for DELETE /clear route
exports.clear = (req, res) => {
    try {
        req.session.cart = []; //clear cart data in session
        console.log("Cart cleared successfully (/cart/clear)");
        return res.status(200).json({ message: "Cart cleared successfully" });
    } catch (err) {
        console.error("Error clearing cart: ", err);
        return res.status(400).json({ message: "Error clearing cart: " + err });
    }
}

