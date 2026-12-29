import { useSyncExternalStore } from "react";
import { parseMine, type Mine } from "./record";

const KEY = "bodylog.my";

export type Saved =
  /** 서버에서 그리는 중이라 아직 읽지 못했다. */
  | { status: "loading" }
  | { status: "empty" }
  | { status: "broken" }
  /** kept가 거짓이면 저장하지 못해 화면을 닫으면 사라진다(S12-13). */
  | { status: "ok"; mine: Mine; kept: boolean };

const LOADING: Saved = { status: "loading" };
const EMPTY: Saved = { status: "empty" };
const listeners = new Set<() => void>();
let unsaved: Saved | null = null;
let last: { text: string; saved: Saved } | null = null;

export function readMine(): Saved {
  if (unsaved) return unsaved;
  let text: string | null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (text === null) return EMPTY;
  if (last?.text !== text) {
    const mine = parseMine(text);
    last = { text, saved: mine ? { status: "ok", mine, kept: true } : { status: "broken" } };
  }
  return last.saved;
}

export function saveMine(mine: Mine) {
  try {
    localStorage.setItem(KEY, JSON.stringify(mine));
    unsaved = null;
  } catch {
    unsaved = { status: "ok", mine, kept: false };
  }
  listeners.forEach((listener) => listener());
}

export function clearMine() {
  unsaved = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 막힌 저장 공간에는 지울 것도 없다.
  }
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  // 다른 탭에서 고치면 storage가 온다. 저장 공간을 통째로 비우면 key가 null이다.
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useMine = () => useSyncExternalStore(subscribe, readMine, () => LOADING);
