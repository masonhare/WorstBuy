document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("shop-search-form");
  const searchInput = document.getElementById("shop-search-bar");
  const searchButton = document.getElementById("shop-search-button");

  // Keep input focus while clicking the magnifier. On touch, the first tap opens search.
  searchButton.addEventListener("mousedown", (event) => event.preventDefault());

  searchForm.addEventListener("submit", (event) => {
    const openTouchSearch = matchMedia("(hover: none)").matches &&
      !searchForm.contains(document.activeElement);
    if (openTouchSearch || !searchInput.value.trim()) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  const signoutButton = document.getElementById("signout-button");
  signoutButton?.addEventListener("click", async () => {
    const response = await fetch("/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const result = await response.json();

    if (response.ok) {
      alert("SUCCESS: " + result.message + "| Status code: " + response.status);
      window.location.href = "/";
    } else if (response.status === 499) {
      window.location.href = "/session_expired";
    } else {
      alert("ERROR: " + result.message + "| Status code: " + response.status);
    }
  });
});
