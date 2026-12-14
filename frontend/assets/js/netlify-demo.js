(() => {
  const auth = document.getElementById("demoAuth");
  const app = document.getElementById("demoApp");
  const login = document.getElementById("demoLogin");
  const tasksNode = document.getElementById("demoTasks");

  let tasks = JSON.parse(localStorage.getItem("taskora_demo_tasks") || "[]");
  let profile = JSON.parse(localStorage.getItem("taskora_demo_profile") || "null");

  function save() {
    localStorage.setItem("taskora_demo_tasks", JSON.stringify(tasks));
  }

  function render() {
    const query = document.getElementById("searchTask")?.value?.toLowerCase() || "";
    const visible = tasks.filter((task) => task.title.toLowerCase().includes(query));
    document.getElementById("statTotal").textContent = tasks.length;
    document.getElementById("statCompleted").textContent = tasks.filter((task) => task.status === "Completed").length;
    document.getElementById("statProgress").textContent = tasks.filter((task) => task.status === "In Progress").length;
    document.getElementById("statOverdue").textContent = tasks.filter((task) => task.status !== "Completed" && task.due && task.due < new Date().toISOString().slice(0, 10)).length;
    tasksNode.innerHTML = visible.length ? visible.map((task) =>
      `<div class="recent-item"><span class="priority-dot ${task.priority}"></span><div><strong>${escapeHtml(task.title)}</strong><small>${task.status}</small></div><button class="icon-button" type="button" data-toggle-task="${task.id}" aria-label="Toggle complete"><i class="bi bi-check2"></i></button></div>`
    ).join("") : '<div class="empty-state"><p>No tasks yet. Add your first task.</p></div>';
  }

  function openApp() {
    auth.style.display = "none";
    app.classList.add("active");
    document.getElementById("demoAvatar").textContent = profile.name[0].toUpperCase();
    document.getElementById("demoGreeting").textContent = `Good day, ${profile.name.split(" ")[0]}`;
    render();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
  }

  login.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("demoName").value.trim();
    const email = document.getElementById("demoEmail").value.trim();
    if (!email) return;
    profile = { name: name || email.split("@")[0], email };
    localStorage.setItem("taskora_demo_profile", JSON.stringify(profile));
    openApp();
  });

  document.getElementById("logoutDemo").addEventListener("click", () => {
    localStorage.removeItem("taskora_demo_profile");
    profile = null;
    app.classList.remove("active");
    auth.style.display = "";
  });

  document.getElementById("addDemoTask").addEventListener("click", () => {
    const title = prompt("Task title");
    if (!title?.trim()) return;
    tasks.unshift({
      id: Date.now(),
      title: title.trim(),
      priority: "Medium",
      status: "To Do",
      due: "",
    });
    save();
    render();
  });

  document.getElementById("searchTask").addEventListener("input", render);
  tasksNode.addEventListener("click", (event) => {
    const button = event.target.closest("[data-toggle-task]");
    if (!button) return;
    const task = tasks.find((item) => item.id === Number(button.dataset.toggleTask));
    if (task) task.status = task.status === "Completed" ? "To Do" : "Completed";
    save();
    render();
  });

  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  if (profile) openApp();
})();
