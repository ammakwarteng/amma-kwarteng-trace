/* Which completed roadmap items this browser has already seen completed (courses and milestones).
   A completion animation plays only for something completed since the last visit. The very first visit
   (or a browser that blocks storage) celebrates nothing, so loads and refreshes never replay anything. */

const KEY = "trace.roadmap.completed";
const OLD = "trace.courses.completed";   // the earlier course-only list, carried over

let set = null;
let first = false;
let loaded = false;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* storage off */ }
}

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const v = localStorage.getItem(KEY);
    if (v) { set = new Set(JSON.parse(v)); return; }
    const old = localStorage.getItem(OLD);
    if (old) { set = new Set(JSON.parse(old).map((n) => `course:${n}`)); save(); return; }
    set = new Set(); first = true; save();
  } catch { set = null; }
}

// true if `key` is completed now but this browser hasn't seen it completed yet
export function isNewlyCompleted(key) {
  load();
  if (!set) return false;
  if (first) { if (!set.has(key)) { set.add(key); save(); } return false; }
  return !set.has(key);
}

export function markSeen(key) {
  load();
  if (!set || set.has(key)) return;
  set.add(key); save();
}
