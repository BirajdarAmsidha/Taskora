(() => {
  async function init() {
    const [stats, analytics, tasks, activity] = await Promise.all([
      TaskoraAPI.get("/api/dashboard/stats"),
      TaskoraAPI.get("/api/analytics"),
      TaskoraAPI.get("/api/tasks?sort=newest"),
      TaskoraAPI.get("/api/activity"),
    ]);
    document.getElementById("statTotal").textContent = stats.total;
    document.getElementById("statCompleted").textContent = stats.completed;
    document.getElementById("statProgress").textContent = stats.in_progress;
    document.getElementById("statOverdue").textContent = stats.overdue;
    document.getElementById("completionRate").textContent = `${stats.completion_rate}%`;

    new Chart(document.getElementById("weeklyChart"), {
      type: "bar",
      data: { labels: analytics.weekly.labels, datasets: [
        { label: "Completed", data: analytics.weekly.completed, backgroundColor: "#635bff", borderRadius: 6, barThickness: 14 },
        { label: "Created", data: analytics.weekly.created, backgroundColor: "#e8eafd", borderRadius: 6, barThickness: 14 },
      ] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 8, usePointStyle: true } } }, scales: { y: { beginAtZero: true, grid: { color: "#edf1f6" }, ticks: { precision: 0 } }, x: { grid: { display: false } } } },
    });
    new Chart(document.getElementById("statusChart"), {
      type: "doughnut",
      data: { labels: analytics.status.labels, datasets: [{ data: analytics.status.values, backgroundColor: ["#b7c0cd", "#f4a340", "#16a67a"], borderWidth: 0, hoverOffset: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { boxWidth: 8, usePointStyle: true } } } },
    });

    const upcoming = tasks.filter((task) => task.due_date && task.status !== "Completed").sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 5);
    document.getElementById("upcomingTasks").innerHTML = upcoming.length ? upcoming.map((task) => `
      <div class="deadline-item"><i class="bi bi-calendar-event"></i><div><strong>${escapeHtml(task.title)}</strong><small>${formatDate(task.due_date)}</small></div><span class="priority-dot ${task.priority}"></span></div>`).join("") : '<div class="empty-state"><p>No upcoming deadlines.</p></div>';

    document.getElementById("recentTasks").innerHTML = tasks.slice(0, 5).length ? tasks.slice(0, 5).map((task) => `
      <div class="recent-item"><span class="priority-dot ${task.priority}"></span><div><strong>${escapeHtml(task.title)}</strong><small>${task.status} · ${task.category}</small></div></div>`).join("") : '<div class="empty-state"><p>No tasks yet.</p></div>';
  }
  init().catch((error) => showToast(error.message, "exclamation-circle"));
})();
