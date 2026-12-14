(() => {
  async function init() {
    const data = await TaskoraAPI.get("/api/analytics");
    new Chart(document.getElementById("trendChart"), {
      type: "line",
      data: { labels: data.weekly.labels, datasets: [{ label: "Completed", data: data.weekly.completed, borderColor: "#635bff", backgroundColor: "rgba(99,91,255,.08)", fill: true, tension: .35, pointRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } },
    });
    new Chart(document.getElementById("analyticsStatusChart"), {
      type: "doughnut",
      data: { labels: data.status.labels, datasets: [{ data: data.status.values, backgroundColor: ["#b7c0cd", "#f4a340", "#16a67a"], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { boxWidth: 8, usePointStyle: true } } } },
    });
    new Chart(document.getElementById("priorityChart"), {
      type: "pie",
      data: { labels: data.priority.labels, datasets: [{ data: data.priority.values, backgroundColor: ["#e05260", "#f4a340", "#16a67a"], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 8, usePointStyle: true } } } },
    });
  }
  init().catch((error) => showToast(error.message, "exclamation-circle"));
})();
