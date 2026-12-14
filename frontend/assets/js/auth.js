(() => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const data = await TaskoraAPI.post("/api/auth/login", {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
      });
      showToast(data.message);
      window.location.href = data.redirect;
    } catch (error) { showToast(error.message, "exclamation-circle"); }
  });

  registerForm?.addEventListener("submit", async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    try {
      const data = await TaskoraAPI.post("/api/auth/register", {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
      });
      showToast(data.message);
      window.location.href = data.redirect;
    } catch (error) { showToast(error.message, "exclamation-circle"); }
  });
})();
