document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkout-form");
  const submit = form.querySelector("button[type=submit]");
  const message = document.getElementById("message");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { "payment-method": method, ...data } = Object.fromEntries(new FormData(form));
    message.hidden = true;
    submit.disabled = true;

    try {
      const response = await fetch("/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, paymentInfo: { method } }),
      });
      if (response.status === 499) {
        window.location.href = "/session_expired";
        return;
      }
      const result = await response.json();
      if (response.ok) {
        form.reset();
        document.getElementById("checkout-details").hidden = true;
        document.querySelector(".store-page-heading").hidden = true;
        document.getElementById("checkout-confirmation").textContent =
          "Your order total was " + result.displayTotal + ", including " + result.displayTax + " in estimated tax.";
        document.getElementById("checkout-success").hidden = false;
        document.getElementById("checkout-success-title").focus();
        return;
      }
      message.textContent = result.message;
    } catch {
      message.textContent = "Unable to complete checkout. Please review your cart before trying again.";
    } finally {
      submit.disabled = false;
    }
    message.hidden = false;
  });
});
