// Centralized keyboard shortcut registry.
// Supports single-key and two-key sequences (e.g. "G then D").
// Avoids conflicts with input fields — shortcuts are ignored when the active element
// is an input, textarea, contenteditable, or [data-shortcut-ignore].

const shortcuts = [];
const sequenceTimers = new Map();
let lastSequenceKey = null;
let lastSequenceTime = 0;
const SEQUENCE_TIMEOUT = 800;

function isTypingTarget() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable ||
    el.getAttribute("data-shortcut-ignore") !== null
  );
}

export function registerShortcut(shortcut) {
  // shortcut: { id, keys: ["mod+k"], description, category, handler, allowInInput?, global? }
  shortcuts.push(shortcut);
  return () => {
    const idx = shortcuts.indexOf(shortcut);
    if (idx > -1) shortcuts.splice(idx, 1);
  };
}

export function getRegisteredShortcuts() {
  return [...shortcuts];
}

function matchesKey(e, keyDef) {
  // keyDef format: "mod+k", "g+d", "escape", "slash"
  const parts = keyDef.toLowerCase().split("+");
  const needMod = parts.includes("mod");
  const needShift = parts.includes("shift");
  const needAlt = parts.includes("alt");
  const key = parts[parts.length - 1];

  const mod = e.metaKey || e.ctrlKey;
  if (needMod !== mod) return false;
  if (needShift !== e.shiftKey) return false;
  if (needAlt !== e.altKey) return false;

  let eKey = e.key.toLowerCase();
  if (key === "escape") eKey = e.key === "Escape" ? "escape" : eKey;
  if (key === "slash" && e.key === "/") return true;
  if (key === "question" && e.key === "?") return true;

  return eKey === key;
}

function handleKeyDown(e) {
  // Two-key sequences: G then X
  if (!isTypingTarget() && (e.metaKey || e.ctrlKey) === false && !e.altKey) {
    if (e.key.toLowerCase() === "g" && !lastSequenceKey) {
      lastSequenceKey = "g";
      lastSequenceTime = Date.now();
      e.preventDefault();
      return;
    }
    if (lastSequenceKey === "g" && Date.now() - lastSequenceTime < SEQUENCE_TIMEOUT) {
      const secondKey = e.key.toLowerCase();
      const match = shortcuts.find((s) => {
        const seq = s.sequence;
        return seq && seq[0] === "g" && seq[1] === secondKey;
      });
      if (match) {
        e.preventDefault();
        match.handler(e);
        lastSequenceKey = null;
        return;
      }
    }
  }

  // Single-key shortcuts
  for (const s of shortcuts) {
    if (s.sequence) continue;
    if (!s.allowInInput && isTypingTarget()) continue;
    if (s.keys.some((k) => matchesKey(e, k))) {
      e.preventDefault();
      s.handler(e);
      return;
    }
  }

  // Clear stale sequence
  if (lastSequenceKey && Date.now() - lastSequenceTime > SEQUENCE_TIMEOUT) {
    lastSequenceKey = null;
  }
}

let initialized = false;
export function initKeyboardShortcuts() {
  if (initialized) return;
  window.addEventListener("keydown", handleKeyDown, true);
  initialized = true;
}

export { isTypingTarget };