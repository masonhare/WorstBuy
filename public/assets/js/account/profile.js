document.addEventListener("DOMContentLoaded", () => {
  function bindAccountAction(buttonId, noticeId, url, method, onSuccess) {
    const button = document.getElementById(buttonId);
    const notice = document.getElementById(noticeId);
    button.addEventListener("click", async () => {
      button.disabled = true;
      notice.hidden = true;

      try {
        const response = await fetch(url, { method });
        if (response.status === 499) {
          window.location.href = "/session_expired";
          return;
        }
        const result = await response.json();
        if (response.ok) {
          await onSuccess(result, notice);
          return;
        }
        notice.textContent = result.message;
      } catch {
        notice.textContent = "Unable to complete this request. Please try again.";
      } finally {
        button.disabled = false;
      }
      notice.classList.add("store-notice-error");
      notice.hidden = false;
    });
  }

  bindAccountAction("reset-password-button", "profile-password-message", "/auth/reset_password", "POST", (result, notice) => {
    notice.textContent = result.message;
    notice.classList.remove("store-notice-error");
    notice.hidden = false;
  });
  bindAccountAction("delete-account-button", "profile-delete-message", "/auth/delete_account", "DELETE", async () => {
    await fetch("/auth/logout", { method: "POST" });
    window.location.href = "/";
  });
});
