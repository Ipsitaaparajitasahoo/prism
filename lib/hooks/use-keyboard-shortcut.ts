"use client";

import * as React from "react";

type Combo = string;

function parse(combo: Combo) {
  const tokens = combo.toLowerCase().split("+").map((t) => t.trim());
  return {
    meta: tokens.includes("cmd") || tokens.includes("meta"),
    ctrl: tokens.includes("ctrl"),
    shift: tokens.includes("shift"),
    alt: tokens.includes("alt"),
    key: tokens[tokens.length - 1]!,
  };
}

function isMac() {
  if (typeof navigator === "undefined") return false;
  return /Mac|iP(hone|od|ad)/.test(navigator.platform);
}

export function useKeyboardShortcut(
  combo: Combo,
  handler: (e: KeyboardEvent) => void,
  options: { enabled?: boolean; preventDefault?: boolean } = {},
) {
  const { enabled = true, preventDefault = true } = options;

  const handlerRef = React.useRef(handler);
  React.useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  React.useEffect(() => {
    if (!enabled) return;
    const parsed = parse(combo);
    const mac = isMac();

    const onKeyDown = (e: KeyboardEvent) => {
      const needMod = parsed.meta || parsed.ctrl;
      const modPressed = needMod
        ? mac
          ? e.metaKey
          : e.ctrlKey
        : !e.metaKey && !e.ctrlKey;

      if (!modPressed) return;
      if (parsed.shift !== e.shiftKey) return;
      if (parsed.alt !== e.altKey) return;
      if (e.key.toLowerCase() !== parsed.key) return;

      if (preventDefault) e.preventDefault();
      handlerRef.current(e);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo, enabled, preventDefault]);
}
