(() => {
  "use strict";
  const button = document.getElementById("ryuPlay");
  const status = document.getElementById("ryuLaunchStatus");
  const label = document.getElementById("ryuLibraryStatus");
  const home = document.getElementById("ryuHomeStatus");
  if (!button || !status || !label || !home) return;
  // Android browser handoff is a user-clicked, fixed package link; no credentials.
  const android = document.getElementById("ryuAndroidPlay");
  if (android && /Android/i.test(navigator.userAgent) && location.protocol === "https:") {
    button.hidden = true;
    button.classList.add("hidden");
    android.hidden = false;
    android.classList.remove("hidden");
    label.textContent = "Vestavěný Android prototyp";
    home.textContent = "ANDROID";
    status.textContent = "Vyžaduje FOXEY Arcade (Unified Dev) 0.2.1 nebo novější. RoadsYetUnknown je vestavěné, druhé APK nepotřebuješ. Spuštění potvrdíš v aplikaci.";
    return;
  }
  // Never send launch requests from the public site or to another origin.
  if (location.protocol !== "http:" || location.hostname !== "localhost") return;
  async function check() {
    try {
      const response = await fetch("/__arcade_native/status", {cache: "no-store"});
      if (!response.ok) return;
      const data = await response.json();
      if (data.launcher !== "foxey-local-v1") return;
      if (data.available !== true) {
        status.textContent = "Windows launcher nenašel RoadsYetUnknown.exe.";
        return;
      }
      button.disabled = false;
      label.textContent = "Windows prototyp";
      home.textContent = "WINDOWS";
      status.textContent = "Nativní Windows hra je připravená. Herní savy zůstávají v Godotu.";
    } catch (_) { /* Static web is not a native launcher. */ }
  }
  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    try {
      const response = await fetch("/__arcade_native/roads-yet-unknown", {
        method: "POST", headers: {"X-FOXEY-Launch": "roads-yet-unknown"}
      });
      const data = await response.json();
      if (response.ok && data.ok === true) status.textContent = "Požadavek na spuštění hry byl přijat.";
      else if (data.reason === "running") status.textContent = "Hra už běží.";
      else status.textContent = "Hru se nepodařilo spustit. Zkontroluj Windows launcher a EXE.";
    } catch (_) {
      status.textContent = "Místní launcher není dostupný.";
    } finally { button.disabled = false; }
  });
  check();
})();
