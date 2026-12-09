const { DateTime } = require("luxon");
const { Transaction } = require("sequelize");
const { Product } = require("../models/index.js");
const { send } = require("../utils/mailer.js");
const updateCart = require("../utils/updateCart.js");
const { paymentMethods, getCheckoutSummary, lineTotalCents, formatUsd, getProductPrice } = require("../utils/checkoutPricing.js");

exports.checkout = async (req, res) => {
    const { data: checkoutData, paymentInfo } = req.body;
    const method = paymentMethods.find(option => option.id === paymentInfo?.method);
    const cartData = req.cartData;

    if (!cartData.length) return res.status(400).json({ message: "Your cart is empty." });
    if (!method) return res.status(400).json({ message: "Choose a demo payment method." });

    const shippingFields = ["name", "email", "address", "city", "state", "zip", "shipping-method"];
    if (shippingFields.some(field => typeof checkoutData?.[field] !== "string" || !checkoutData[field].trim())) {
        return res.status(400).json({ message: "Complete the shipping information." });
    }

    try {
        const order = await processOrder(cartData);
        if (order.message) {
            req.session.cart = await updateCart(cartData);
            return res.status(400).json({ message: order.message });
        }

        req.session.cart = [];
        const summary = getCheckoutSummary(order.items);
        const displayTotal = formatUsd(summary.totalCents);
        const displayTax = formatUsd(summary.taxCents);
        const deliveryDate = DateTime.fromMillis(Math.max(...order.items.map(item => +item.delivery_date)))
            .toFormat("M/d 'at about' h:mm a");

        if (["EMAIL_HOST", "EMAIL_PORT", "EMAIL_USER", "EMAIL_PASS"].every(key => process.env[key])) {
            const safe = value => String(value).replace(/[&<>"']/g, char =>
                ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
            );

            try {
                await send({
                    sender: process.env.EMAIL_USER,
                    to: [checkoutData.email],
                    subject: "Worst Buy demo order confirmation",
                    htmlContent: `
                        <h1>Your demo order was placed</h1>
                        <ul>${order.items.map(item =>
                            `<li>${safe(item.name)} × ${item.quantity} · ${formatUsd(lineTotalCents(item))}</li>`
                        ).join("")}</ul>
                        <p>Subtotal ${formatUsd(summary.subtotalCents)}<br>
                        Shipping: Free<br>
                        Estimated tax (${summary.taxPercent}% demo rate) ${displayTax}<br>
                        <strong>Order total ${displayTotal}</strong></p>
                        <h2>Shipping Information</h2>
                        <p>${safe(checkoutData.name)}<br>
                        ${safe(checkoutData.address)}<br>
                        ${safe(checkoutData.city)}, ${safe(checkoutData.state)} ${safe(checkoutData.zip)}</p>
                        <p>Shipping method: ${safe(checkoutData["shipping-method"])}<br>
                        Demo payment: ${method.label}<br>
                        Estimated delivery: ${deliveryDate}</p>
                    `,
                });
            } catch (error) {
                console.error("Demo order was placed, but its confirmation email could not be sent:", error.message);
            }
        }

        return res.status(200).json({
            message: "Demo order placed.",
            price: (summary.totalCents / 100).toFixed(2),
            summary,
            displayTotal,
            displayTax,
            cartData: order.items,
            checkoutData,
            paymentData: { method: method.id },
            deliveryDate,
        });
    } catch (error) {
        console.error("Error during checkout:", error);
        return res.status(500).json({ message: "Unable to complete your demo order. Please try again." });
    }
};

async function processOrder(cartData) {
    const quantities = new Map();
    for (const item of cartData) {
        const id = Number(item.productId);
        const quantity = Number(item.quantity);
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantities.has(id)) {
            return { message: "Your cart has an invalid item quantity. Review your cart and try again." };
        }
        quantities.set(id, quantity);
    }

    const sequelize = Product.sequelize;
    const options = sequelize.getDialect() === "sqlite" ? { type: Transaction.TYPES.IMMEDIATE } : {};
    return sequelize.transaction(options, async transaction => {
        const products = await Product.findAll({
            where: { id: [...quantities.keys()] },
            order: [["id", "ASC"]],
            lock: transaction.LOCK.UPDATE,
            transaction,
        });

        if (products.length !== quantities.size || products.some(product => product.stock < quantities.get(product.id))) {
            return { message: "Availability changed. Review the quantities in your cart and try again." };
        }

        const items = [];
        for (const product of products) {
            const quantity = quantities.get(product.id);
            await product.update({
                stock: product.stock - quantity,
                bought_count: product.bought_count + quantity,
            }, { transaction });
            items.push({
                productId: String(product.id),
                name: product.name,
                price: getProductPrice(product),
                image_path: product.image_path,
                delivery_date: product.delivery_date,
                quantity,
            });
        }
        return { items };
    });
}
