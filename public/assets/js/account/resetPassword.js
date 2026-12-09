document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reset-password");
  if (!form) return;

  const submit = form.querySelector("button[type=submit]");
  const errorMessage = document.getElementById("reset-password-error");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const token = new URLSearchParams(window.location.search).get("token");
    errorMessage.hidden = true;
    submit.disabled = true;
    try {
      const response = await fetch("/auth/reset_password?token=" + encodeURIComponent(token), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: fields.get("current-password"),
          newPassword: fields.get("new-password"),
          confirmPassword: fields.get("confirm-password"),
        }),
      });
      if (response.status === 200) {
        window.location.href = "/auth/reset_password_success";
        return;
      }
      if (response.status === 499) {
        window.location.href = "/session_expired";
        return;
      }
      const result = await response.json();
      errorMessage.textContent = result.message;
    } catch {
      errorMessage.textContent = "Unable to update your password. Please try again.";
    } finally {
      submit.disabled = false;
    }
    errorMessage.hidden = false;
  });
});
