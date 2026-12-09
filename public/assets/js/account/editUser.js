document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".edit-user-form");
  if (!form) return;
  const notice = document.getElementById("edit-user-message");
  const submit = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { id, password, ...fields } = Object.fromEntries(new FormData(form));
    if (password) fields.password = password;
    notice.hidden = true;
    submit.disabled = true;

    try {
      const response = await fetch("/admin/edit_user/" + encodeURIComponent(id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (response.ok) {
        window.location.href = "/admin/view_users";
        return;
      }
      if (response.status === 499) {
        window.location.href = "/session_expired";
        return;
      }
      const result = await response.json();
      notice.textContent = result.message;
    } catch {
      notice.textContent = "Unable to save this user. Please try again.";
    } finally {
      submit.disabled = false;
    }
    notice.hidden = false;
  });
});
