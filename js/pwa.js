(() => {
  const installButton = document.getElementById("install-app-btn");
  const notifyButton = document.getElementById("enable-notifications-btn");
  const status = document.getElementById("app-tools-status");
  if (!installButton || !notifyButton || !status) return;
  let installPrompt = null;
  const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const setStatus = message => { status.textContent = message; };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installButton.disabled = false;
    installButton.textContent = "Install My Shawty";
    setStatus("Ready to install on this device.");
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButton.disabled = true;
    installButton.textContent = "App installed";
    setStatus("My Shawty is installed on this device.");
  });
  if (isInstalled()) {
    installButton.disabled = true;
    installButton.textContent = "App installed";
    setStatus("You are using the installed app.");
  }
  installButton.addEventListener("click", async () => {
    if (isInstalled()) return setStatus("The app is already installed on this device.");
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      setStatus(choice.outcome === "accepted" ? "Installation accepted. Look for My Shawty on your device." : "Installation was cancelled. You can try again from your browser menu.");
      return;
    }
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) setStatus("On iPhone or iPad: open Share in Safari, then choose Add to Home Screen.");
    else if (/Android/.test(ua)) setStatus("On Android: open your browser menu and choose Install app or Add to Home screen.");
    else setStatus("Use your browser's Install app option in the address bar or browser menu.");
  });
  notifyButton.addEventListener("click", async () => {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("This browser does not support web push notifications.");
      return;
    }
    if (!window.MY_SHAWTY_PUSH_CONFIG?.vapidPublicKey || !window.MY_SHAWTY_PUSH_CONFIG?.subscribeUrl) {
      setStatus("Push delivery is not connected yet. Notification permission is deliberately not requested until the private delivery service is ready.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { setStatus("Notifications were not enabled. You can change this in browser settings."); return; }
      const registration = await navigator.serviceWorker.ready;
      const key = window.MY_SHAWTY_PUSH_CONFIG.vapidPublicKey.replace(/-/g,"+").replace(/_/g,"/");
      const decoded = Uint8Array.from(atob(key.padEnd(Math.ceil(key.length/4)*4,"=")), c => c.charCodeAt(0));
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:decoded });
      const response = await fetch(window.MY_SHAWTY_PUSH_CONFIG.subscribeUrl, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        credentials:"include", body:JSON.stringify(subscription)
      });
      if (!response.ok) throw new Error("Subscription could not be saved.");
      setStatus("Notifications are enabled on this device.");
    } catch (error) { setStatus(error.message || "Could not enable notifications on this device."); }
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").then(() => {
      if (!isInstalled()) setStatus("Install My Shawty for a full-screen experience. Your browser may also offer an install option.");
    }).catch(() => setStatus("App installation support could not be started in this browser.")));
  }
})();