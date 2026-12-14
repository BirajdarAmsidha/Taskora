window.TaskoraAPI = {
  async request(url, options = {}) {
    const headers = Object.assign(
      { "Content-Type": "application/json", "X-CSRFToken": document.querySelector('meta[name="csrf-token"]')?.content || "" },
      options.headers || {}
    );
    const response = await fetch(url, { ...options, headers });
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    return data;
  },
  get(url) { return this.request(url); },
  post(url, data) { return this.request(url, { method: "POST", body: JSON.stringify(data) }); },
  put(url, data) { return this.request(url, { method: "PUT", body: JSON.stringify(data) }); },
  patch(url, data) { return this.request(url, { method: "PATCH", body: JSON.stringify(data) }); },
  delete(url) { return this.request(url, { method: "DELETE" }); },
};
