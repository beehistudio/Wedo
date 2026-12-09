self.addEventListener("push", (event) => {
  let payload = { title: "Nhà Mình", body: "" };
  try {
    payload = event.data ? { ...payload, ...event.data.json() } : payload;
  } catch {
    payload.body = event.data ? event.data.text() : "";
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "Nhà Mình", {
      body: payload.body || "",
      icon: "/favicon.svg",
      data: { url: "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const win of windows) {
        if ("focus" in win) return win.focus();
      }
      return self.clients.openWindow(target);
    }),
  );
});
