(() => {
  async function loadKanban() {
    const tasks = await TaskoraAPI.get("/api/tasks?sort=priority");
    document.querySelectorAll(".kanban-dropzone").forEach((zone) => { zone.innerHTML = ""; });
    tasks.forEach((task) => {
      const zone = document.querySelector(`.kanban-dropzone[data-status="${task.status}"]`);
      if (!zone) return;
      const card = document.createElement("article");
      card.className = "kanban-card";
      card.draggable = true;
      card.dataset.taskId = task.id;
      card.innerHTML = `<div class="kanban-card-top"><span class="badge ${task.priority}">${task.priority}</span><button class="row-menu" type="button" data-kanban-edit="${task.id}"><i class="bi bi-pencil"></i></button></div><h3>${escapeHtml(task.title)}</h3><div class="kanban-card-footer"><span>${task.category}</span><span>${task.due_date ? formatDate(task.due_date) : "No date"}</span></div>`;
      card.addEventListener("dragstart", () => card.classList.add("dragging"));
      card.addEventListener("dragend", () => card.classList.remove("dragging"));
      zone.appendChild(card);
    });
    document.querySelectorAll(".kanban-column").forEach((column) => {
      const status = column.dataset.status;
      column.querySelector(".kanban-count").textContent = column.querySelectorAll(".kanban-card").length;
    });
  }

  document.querySelectorAll(".kanban-dropzone").forEach((zone) => {
    zone.addEventListener("dragover", (event) => event.preventDefault());
    zone.addEventListener("drop", async (event) => {
      event.preventEvent?.();
      event.preventDefault();
      const card = document.querySelector(".kanban-card.dragging");
      if (!card) return;
      try {
        await TaskoraAPI.patch(`/api/tasks/${card.dataset.taskId}/status`, { status: zone.dataset.status });
        showToast(`Task moved to ${zone.dataset.status}.`);
        loadKanban();
      } catch (error) { showToast(error.message, "exclamation-circle"); }
    });
  });

  document.querySelector(".kanban-board")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-kanban-edit]");
    if (button) openTaskModal(await TaskoraAPI.get(`/api/tasks/${button.dataset.kanbanEdit}`));
  });
  window.addEventListener("tasks:changed", loadKanban);
  loadKanban();
})();
