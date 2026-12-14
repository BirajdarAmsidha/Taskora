(() => {
  const modalElement = document.getElementById("taskModal");
  const modal = modalElement ? new bootstrap.Modal(modalElement) : null;
  const form = document.getElementById("taskForm");

  document.querySelectorAll("[data-open-task-modal]").forEach((button) => {
    button.addEventListener("click", () => openTaskModal());
  });

  window.openTaskModal = (task = null) => {
    if (!modal) return;
    document.getElementById("taskModalTitle").textContent = task ? "Edit task" : "Create task";
    document.getElementById("taskId").value = task?.id || "";
    document.getElementById("taskTitle").value = task?.title || "";
    document.getElementById("taskDescription").value = task?.description || "";
    document.getElementById("taskCategory").value = task?.category || "General";
    document.getElementById("taskPriority").value = task?.priority || "Medium";
    document.getElementById("taskStartDate").value = task?.start_date || "";
    document.getElementById("taskDueDate").value = task?.due_date || "";
    document.getElementById("taskStatus").value = task?.status || "To Do";
    modal.show();
  };

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = document.getElementById("taskId").value;
    const payload = {
      title: document.getElementById("taskTitle").value,
      description: document.getElementById("taskDescription").value,
      category: document.getElementById("taskCategory").value,
      priority: document.getElementById("taskPriority").value,
      start_date: document.getElementById("taskStartDate").value,
      due_date: document.getElementById("taskDueDate").value,
      status: document.getElementById("taskStatus").value,
    };
    try {
      if (id) await TaskoraAPI.put(`/api/tasks/${id}`, payload);
      else await TaskoraAPI.post("/api/tasks", payload);
      modal.hide();
      showToast(id ? "Task updated successfully." : "Task created successfully.");
      window.dispatchEvent(new CustomEvent("tasks:changed"));
      if (window.location.pathname === "/tasks") loadTasks();
    } catch (error) { showToast(error.message, "exclamation-circle"); }
  });

  window.loadTasks = async (options = {}) => {
    const params = new URLSearchParams(options);
    const tasks = await TaskoraAPI.get(`/api/tasks?${params}`);
    return tasks;
  };

  const taskList = document.getElementById("taskList");
  if (taskList) {
    const urlParams = new URLSearchParams(window.location.search);
    const searchInput = document.getElementById("taskSearch");
    const priorityFilter = document.getElementById("priorityFilter");
    const statusFilter = document.getElementById("statusFilter");
    const sortSelect = document.getElementById("taskSort");
    searchInput.value = urlParams.get("search") || "";

    async function loadTasks() {
      const tasks = await window.loadTasks({
        search: searchInput.value,
        priority: priorityFilter.value,
        status: statusFilter.value,
        sort: sortSelect.value,
      });
      if (!tasks.length) {
        taskList.innerHTML = '<div class="empty-state"><div><i class="bi bi-check2-circle fs-3"></i><p>No tasks found.</p></div></div>';
        return;
      }
      taskList.innerHTML = tasks.map((task) => `
        <div class="task-row" data-task-id="${task.id}">
          <div class="task-name"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.category)} · ${task.description ? escapeHtml(task.description).slice(0, 45) : "No description"}</small></div>
          <span class="badge ${task.priority}">${task.priority}</span>
          <span class="badge status ${task.status.replace(" ", "-")}">${task.status}</span>
          <small>${task.due_date ? formatDate(task.due_date) : "No deadline"}</small>
          <div class="dropdown">
            <button class="row-menu" type="button" data-bs-toggle="dropdown" aria-expanded="false"><i class="bi bi-three-dots"></i></button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><button class="dropdown-item" type="button" data-edit-task="${task.id}">Edit</button></li>
              <li><button class="dropdown-item" type="button" data-duplicate-task="${task.id}">Duplicate</button></li>
              <li><button class="dropdown-item text-danger" type="button" data-delete-task="${task.id}">Delete</button></li>
            </ul>
          </div>
        </div>`).join("");
    }

    taskList.addEventListener("click", async (event) => {
      const edit = event.target.closest("[data-edit-task]");
      const duplicate = event.target.closest("[data-duplicate-task]");
      const remove = event.target.closest("[data-delete-task]");
      if (edit) openTaskModal(await TaskoraAPI.get(`/api/tasks/${edit.dataset.editTask}`));
      if (duplicate) {
        await TaskoraAPI.post(`/api/tasks/${duplicate.dataset.duplicateTask}/duplicate`, {});
        showToast("Task duplicated.");
        loadTasks();
      }
      if (remove && confirm("Delete this task?")) {
        await TaskoraAPI.delete(`/api/tasks/${remove.dataset.deleteTask}`);
        showToast("Task deleted.");
        loadTasks();
      }
    });

    [searchInput, priorityFilter, statusFilter, sortSelect].forEach((element) =>
      element.addEventListener(element.tagName === "SELECT" ? "change" : "input", loadTasks)
    );
    window.addEventListener("tasks:changed", loadTasks);
    loadTasks();
  }

  window.formatDate = (value) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
  window.escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
})();
