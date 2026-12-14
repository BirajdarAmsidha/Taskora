from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / ".netlify-static"

if OUTPUT.exists():
    shutil.rmtree(OUTPUT)
OUTPUT.mkdir(parents=True)

shutil.copytree(ROOT / "frontend" / "assets", OUTPUT / "assets")

(OUTPUT / "index.html").write_text(
    """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Taskora - Smart Task Management</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link href="/assets/css/style.css" rel="stylesheet">
  <style>
    .netlify-demo-shell { min-height: 100vh; }
    .demo-auth { width: min(440px, calc(100vw - 32px)); margin: 10vh auto; }
    .demo-app { display: none; }
    .demo-app.active { display: block; }
  </style>
</head>
<body>
  <div id="demoAuth" class="demo-auth auth-card">
    <a class="brand auth-brand" href="/"><span class="brand-mark"><i class="bi bi-check2-square"></i></span><span>Taskora</span></a>
    <div class="auth-heading"><p class="eyebrow">Netlify demo</p><h1 id="authTitle">Sign in to Taskora</h1><p>Preview Taskora locally in this browser.</p></div>
    <form id="demoLogin">
      <div class="field"><label for="demoName">Name</label><input id="demoName" type="text" placeholder="Your name"></div>
      <div class="field"><label for="demoEmail">Email address</label><input id="demoEmail" type="email" placeholder="you@example.com" required></div>
      <button class="btn-primary w-100" type="submit">Open dashboard <i class="bi bi-arrow-right"></i></button>
    </form>
  </div>

  <div id="demoApp" class="demo-app netlify-demo-shell">
    <div class="sidebar" id="sidebar">
      <a class="brand" href="/"><span class="brand-mark"><i class="bi bi-check2-square"></i></span><span>Taskora</span></a>
      <nav class="sidebar-nav">
        <span class="nav-label">Workspace</span>
        <a class="nav-link active" href="/"><i class="bi bi-grid"></i><span>Dashboard</span></a>
      </nav>
    </div>
    <div class="app-shell">
      <header class="topbar">
        <button class="icon-button d-lg-none" id="menuToggle" type="button"><i class="bi bi-list"></i></button>
        <div class="top-search"><i class="bi bi-search"></i><input id="searchTask" type="search" placeholder="Search tasks..."></div>
        <div class="top-actions"><span class="avatar" id="demoAvatar">T</span></div>
      </header>
      <main class="main-content">
        <section class="page-heading">
          <div><p class="eyebrow">Dashboard</p><h1 id="demoGreeting">Good day</h1><p>Your browser-based Taskora demo.</p></div>
          <button class="btn-primary" id="addDemoTask" type="button"><i class="bi bi-plus-lg"></i> Add task</button>
        </section>
        <section class="stat-grid">
          <article class="stat-card"><span class="stat-icon purple"><i class="bi bi-stack"></i></span><div><p>Total tasks</p><strong id="statTotal">0</strong></div></article>
          <article class="stat-card"><span class="stat-icon green"><i class="bi bi-check2-circle"></i></span><div><p>Completed</p><strong id="statCompleted">0</strong></div></article>
          <article class="stat-card"><span class="stat-icon amber"><i class="bi bi-clock"></i></span><div><p>In progress</p><strong id="statProgress">0</strong></div></article>
          <article class="stat-card"><span class="stat-icon red"><i class="bi bi-exclamation-circle"></i></span><div><p>Overdue</p><strong id="statOverdue">0</strong></div></article>
        </section>
        <section class="dashboard-grid">
          <article class="panel" style="padding:20px"><div class="panel-heading"><div><p class="eyebrow">Tasks</p><h2>My tasks</h2></div></div><div id="demoTasks"></div></article>
          <article class="panel" style="padding:20px"><div class="panel-heading"><div><p class="eyebrow">Demo storage</p><h2>Browser data</h2></div></div><p class="text-muted">Tasks are saved in localStorage on this device.</p><button class="btn-secondary" id="logoutDemo" type="button">Sign out</button></article>
        </section>
      </main>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="/assets/js/netlify-demo.js"></script>
</body>
</html>
""",
    encoding="utf-8",
)
