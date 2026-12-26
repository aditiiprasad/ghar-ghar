/** The project was renamed once. Carries an earlier visitor's save over to the new name, then forgets the old one. */
export function adoptOldSave(suffix: "save" | "settings") {
  if (typeof localStorage === "undefined") return;
  try {
    const old = ["aditis", "world", suffix].join("-"), now = `ghar-ghar-${suffix}`, kept = localStorage.getItem(old);
    if (kept && !localStorage.getItem(now)) localStorage.setItem(now, kept);
    localStorage.removeItem(old);
  } catch { /* storage blocked: start fresh */ }
}
