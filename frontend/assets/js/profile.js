(() => {
  const form = document.getElementById("profileForm");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const data = await TaskoraAPI.patch("/api/profile", {
        name: document.getElementById("profileName").value,
        email: document.getElementById("profileEmail").value,
      });
      showToast(data.message);
      window.location.reload();
    } catch (error) { showToast(error.message, "exclamation-circle"); }
  });
})();
