/**
 * Saving for the editing tools (dialogue-editor.html, team-answers.html): each writes one
 * "…-extra.js" file in the project folder. In Chrome the chosen file is remembered
 * (IndexedDB), so the next save writes straight to it; elsewhere the file is downloaded.
 * Drafts are kept in localStorage until they are saved.
 */
const ExtrasFile = (() => {
  const openDb = () =>
    new Promise((resolve, reject) => {
      const req = indexedDB.open("dialogue-editor", 1); // name kept so earlier choices still count
      req.onupgradeneeded = () => req.result.createObjectStore("handles");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

  const getHandle = async (key) => {
    try {
      const db = await openDb();
      return await new Promise((resolve) => {
        const req = db.transaction("handles").objectStore("handles").get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  };

  const setHandle = async (key, handle) => {
    try {
      const db = await openDb();
      db.transaction("handles", "readwrite").objectStore("handles").put(handle, key);
    } catch {
      /* not kept – the picker just asks again */
    }
  };

  /**
   * Writes the file (or downloads it).
   * @param {{text: string, fileName: string, handleKey: string}} options
   * @returns {Promise<string|null>} A status line, or null if the user cancelled
   */
  const save = async ({ text, fileName, handleKey }) => {
    try {
      if (window.showSaveFilePicker) {
        let handle = await getHandle(handleKey);
        if (handle && (await handle.requestPermission({ mode: "readwrite" })) !== "granted") handle = null;
        if (!handle) {
          handle = await window.showSaveFilePicker({
            suggestedName: fileName,
            types: [{ description: "JavaScript", accept: { "text/javascript": [".js"] } }],
          });
          await setHandle(handleKey, handle);
        }
        const writable = await handle.createWritable();
        await writable.write(text);
        await writable.close();
        return `gespeichert in ${handle.name} – Karte neu laden`;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return null;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
    return `heruntergeladen – ${fileName} in den Projektordner legen`;
  };

  const readDraft = (key) => {
    try {
      const draft = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(draft) ? draft : null;
    } catch {
      return null;
    }
  };

  const writeDraft = (key, entries) => {
    try {
      if (entries) localStorage.setItem(key, JSON.stringify(entries));
      else localStorage.removeItem(key);
    } catch {
      /* private window: the draft just isn't kept */
    }
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return "in der Zwischenablage";
    } catch {
      window.prompt("Kopieren:", text);
      return "";
    }
  };

  return { save, readDraft, writeDraft, copy };
})();
