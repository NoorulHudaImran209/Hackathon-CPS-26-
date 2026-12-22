// Tiny IndexedDB helper. All data stays on this device. "sessions" is used later by the physiotherapy page.
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open("sehat", 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore("records", { keyPath: "id", autoIncrement: true }); d.createObjectStore("sessions", { keyPath: "id", autoIncrement: true }); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const run = async (store, mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => { const q = fn(db.transaction(store, mode).objectStore(store)); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
};
export const dbAll = s => run(s, "readonly", o => o.getAll());
export const dbPut = (s, v) => run(s, "readwrite", o => o.put(v));
export const dbDel = (s, id) => run(s, "readwrite", o => o.delete(id));
export const dbClear = s => run(s, "readwrite", o => o.clear());
