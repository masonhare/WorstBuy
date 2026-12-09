const DEMO_TAX_PERCENT = 8.25;
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const paymentMethods = [
    { id: 'credit-card', label: 'Credit or debit card', example: 'Demo card ending in 4242', mark: 'CARD' },
    { id: 'paypal', label: 'PayPal', example: 'Demo PayPal wallet', mark: 'PP' },
    { id: 'gift-card', label: 'Store gift card', example: 'Demo gift card ending in 8042', mark: 'GIFT' },
];

function lineTotalCents(item) {
    return Math.round(Number(item.price) * 100) * item.quantity;
}

function getProductPrice(product) {
    return product.sale_price != null && Number(product.sale_price) < Number(product.price)
        ? product.sale_price
        : product.price;
}

function formatUsd(cents) {
    return usd.format(cents / 100);
}

function getCheckoutSummary(items) {
    const subtotalCents = items.reduce((sum, item) => sum + lineTotalCents(item), 0);
    const taxCents = Math.round(subtotalCents * DEMO_TAX_PERCENT / 100);
    return {
        subtotalCents,
        taxCents,
        totalCents: subtotalCents + taxCents,
        taxPercent: DEMO_TAX_PERCENT,
    };
}

module.exports = { paymentMethods, lineTotalCents, formatUsd, getCheckoutSummary, getProductPrice };
