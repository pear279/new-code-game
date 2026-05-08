import { useEffect, useMemo } from "react";

export type KeyCode = string;

export type Keymap = {
  left: KeyCode;
  right: KeyCode;
  block: KeyCode;
  attack: KeyCode;
  dash: KeyCode;
};

export type Keymaps = {
  p1: Keymap;
  p2: Keymap;
};

export const defaultKeymaps: Keymaps = {
  p1: { left: "KeyA", right: "KeyD", block: "KeyS", attack: "KeyF", dash: "KeyG" },
  p2: { left: "ArrowLeft", right: "ArrowRight", block: "ArrowDown", attack: "Slash", dash: "Period" },
};

export type InputManager = {
  isDown: (code: KeyCode) => boolean;
  wasPressed: (code: KeyCode) => boolean;
  consumeFrame: () => void;
  handleKeyDown: (e: KeyboardEvent) => void;
  handleKeyUp: (e: KeyboardEvent) => void;
  handleBlur: () => void;
};

export function createInputManager(): InputManager {
  const down = new Set<KeyCode>();
  const pressed = new Set<KeyCode>();

  return {
    isDown: (code) => down.has(code),
    wasPressed: (code) => pressed.has(code),
    consumeFrame: () => pressed.clear(),
    handleKeyDown: (e) => {
      if (e.repeat) return;
      down.add(e.code);
      pressed.add(e.code);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    },
    handleKeyUp: (e) => {
      down.delete(e.code);
    },
    handleBlur: () => {
      down.clear();
      pressed.clear();
    },
  };
}

export function useKeyboardInput() {
  const manager = useMemo(() => createInputManager(), []);

  useEffect(() => {
    window.addEventListener("keydown", manager.handleKeyDown, { passive: false });
    window.addEventListener("keyup", manager.handleKeyUp);
    window.addEventListener("blur", manager.handleBlur);

    return () => {
      window.removeEventListener("keydown", manager.handleKeyDown as any);
      window.removeEventListener("keyup", manager.handleKeyUp as any);
      window.removeEventListener("blur", manager.handleBlur as any);
    };
  }, [manager]);

  return manager;
}
