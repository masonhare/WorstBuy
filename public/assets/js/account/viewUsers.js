document.addEventListener("DOMContentLoaded", () => {
  const addForm = document.querySelector(".add-user-form");
  if (!addForm) return;

  async function submit(button, notice, url, options) {
    button.disabled = true;
    notice.hidden = true;
    try {
      const response = await fetch(url, options);
      if (response.status === 499) {
        window.location.href = "/session_expired";
        return null;
      }
      const result = await response.json();
      notice.textContent = result.message;
      notice.classList.toggle("store-notice-error", !response.ok);
      notice.hidden = false;
      return response.ok ? result : null;
    } catch {
      notice.textContent = "Unable to complete this request. Please try again.";
      notice.classList.add("store-notice-error");
      notice.hidden = false;
      return null;
    } finally {
      button.disabled = false;
    }
  }

  addForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(addForm));
    const result = await submit(event.submitter, document.getElementById("add-user-message"), "/admin/add_user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (result) {
      addForm.reset();
      if (document.getElementById("user-search-bar").value) window.location.reload();
    }
  });

  document.querySelectorAll(".delete-user-button").forEach((button) => {
    button.addEventListener("click", async () => {
      const result = await submit(button, document.getElementById("user-directory-message"),
        "/admin/delete_user/" + encodeURIComponent(button.value), { method: "DELETE" });
      if (result) window.location.reload();
    });
  });
});
