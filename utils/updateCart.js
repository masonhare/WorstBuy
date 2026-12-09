
const { Product} = require("../models/index.js");
const { getProductPrice } = require("./checkoutPricing.js");


//* utility function to update cart data with the latest fields from the database
async function updateCart(cartData) {
    try {
        let updatedCartData = [];
        // Refresh the cart with the current catalog prices.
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
                item.price = getProductPrice(product);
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
        return updatedCartData;
    } catch (error) {
        throw new error("Error updating prices in cart data: (updateCart) ", error);
    }
}

module.exports = updateCart;
