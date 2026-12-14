(() => {
  let viewDate = new Date();
  let tasks = [];

  async function init() {
    tasks = await TaskoraAPI.get("/api/tasks");
    render();
  }

  function render() {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    document.getElementById("calendarTitle").textContent = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(viewDate);
    const first = new Date(year, month, 1);
    const grid = document.getElementById("calendarGrid");
    grid.innerHTML = "";
    const start = new Date(year, month, 1 - first.getDay());
    for (let i = 0; i < 42; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
      const dayTasks = tasks.filter((task) => task.due_date === iso);
      const isToday = iso === new Date().toISOString().slice(0, 10);
      const cell = document.createElement("div");
      cell.className = `calendar-day ${day.getMonth() !== month ? "other" : ""} ${isToday ? "today" : ""}`;
      cell.innerHTML = `<span class="calendar-day-number">${day.getDate()}</span>${dayTasks.map((task) => `<span class="calendar-task">${escapeHtml(task.title)}</span>`).join("")}`;
      grid.appendChild(cell);
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const agenda = tasks.filter((task) => task.due_date && task.due_date >= todayIso && task.status !== "Completed").sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 8);
    document.getElementById("calendarAgenda").innerHTML = agenda.length ? agenda.map((task) => `<div class="agenda-item"><strong>${escapeHtml(task.title)}</strong><small>${formatDate(task.due_date)} · ${task.priority}</small></div>`).join("") : '<div class="empty-state"><p>No upcoming tasks.</p></div>';
  }

  document.getElementById("prevMonth")?.addEventListener("click", () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1); render(); });
  document.getElementById("nextMonth")?.addEventListener("click", () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1); render(); });
  init();
})();
