document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".store-rail-controls").forEach((controls) => {
    const [previous, next] = controls.querySelectorAll("button");
    const rail = document.getElementById(previous.getAttribute("aria-controls"));

    function updateControls() {
      previous.disabled = rail.scrollLeft <= 1;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
      controls.hidden = previous.disabled && next.disabled;
    }

    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const [first, second] = rail.children;
      const step = second.offsetLeft - first.offsetLeft;
      rail.scrollBy({ left: step * Number(button.dataset.direction) });
    });
    rail.addEventListener("scroll", updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(rail);
    updateControls();
  });

  document.querySelectorAll(".add-to-cart-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const { productId, name, price, image_path } = button.dataset;
      button.disabled = true;
      try {
        const response = await fetch("/cart/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, name, quantity: 1, price: Number(price), image_path }),
        });

        if (response.ok) {
          window.location.reload();
          return;
        }
        if (response.status === 499) {
          window.location.href = "/session_expired";
          return;
        }
        const result = await response.json();
        alert(result.message);
      } catch {
        alert("Unable to add the item to your cart. Please try again.");
      }
      button.disabled = false;
    });
  });
});
