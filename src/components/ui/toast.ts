"use client";

export type ToastType = "info" | "success" | "error" | "warning";

export interface ToastInput {
  title: string;
  description?: string;
  type?: ToastType;
}

type ToastListener = (item: ToastInput & { id: number }) => void;

const listeners = new Set<ToastListener>();
let nextId = 1;

export const toast = {
  add(input: ToastInput) {
    const item = { ...input, id: nextId++ };
    listeners.forEach((listener) => listener(item));
  },
  subscribe(listener: ToastListener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};