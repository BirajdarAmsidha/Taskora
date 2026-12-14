(() => {
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
  }

  window.showToast = (message, icon = "check-circle") => {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "task-toast";
    toast.innerHTML = `<i class="bi bi-${icon}"></i><span></span>`;
    toast.querySelector("span").textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };

  const globalSearch = document.getElementById("globalSearch");
  if (globalSearch) {
    globalSearch.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && globalSearch.value.trim()) {
        window.location.href = `/tasks?search=${encodeURIComponent(globalSearch.value.trim())}`;
      }
    });
  }
})();
