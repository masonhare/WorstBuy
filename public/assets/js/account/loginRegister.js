document.addEventListener("DOMContentLoaded", () => {
  const loginPanel = document.getElementById("login-panel");
  const registerPanel = document.getElementById("register-panel");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const success = document.getElementById("register-success");

  function showPanel(showRegistration) {
    loginPanel.hidden = showRegistration;
    registerPanel.hidden = !showRegistration;
    (showRegistration ? registerPanel : loginPanel).querySelector("h1").focus();
  }

  document.getElementById("register-link").addEventListener("click", () => {
    success.hidden = true;
    showPanel(true);
  });
  document.getElementById("login-link").addEventListener("click", () => showPanel(false));

  function bindAuthForm(form, errorMessage, onSuccess) {
    const submit = form.querySelector("button[type=submit]");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      errorMessage.hidden = true;
      success.hidden = true;
      submit.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (response.status === 200) {
          onSuccess(data);
          return;
        }
        if (response.status === 499) {
          window.location.href = "/session_expired";
          return;
        }
        if (response.status >= 500) throw new Error();
        const result = await response.json();
        errorMessage.textContent = result.message;
      } catch {
        errorMessage.textContent = "Something went wrong. Please try again.";
      } finally {
        submit.disabled = false;
      }
      errorMessage.hidden = false;
    });
  }

  bindAuthForm(loginForm, document.getElementById("login-error-message"), () => {
    window.location.href = "/";
  });
  bindAuthForm(registerForm, document.getElementById("register-error-message"), ({ email }) => {
    registerForm.reset();
    loginForm.elements.email.value = email;
    loginForm.elements.password.value = "";
    success.textContent = "Account created. Sign in to continue.";
    success.hidden = false;
    showPanel(false);
  });
});
