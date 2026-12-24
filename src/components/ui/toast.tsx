"use client";

import * as React from "react";
import { Toast } from "@base-ui/react/toast";
import { CircleCheck, CircleX, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "info";

type ToastOptions = {
  title: string;
  description?: string;
  type?: ToastType;
};

const ICONS: Record<ToastType, React.ReactNode> = {
  success: <CircleCheck className="size-5 text-emerald-600" />,
  error: <CircleX className="size-5 text-destructive" />,
  info: <Info className="size-5 text-primary" />,
};

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return (
    <>
      {toasts.map((toast) => {
        const type = (toast.type as ToastType | undefined) ?? "info";
        return (
          <Toast.Root
            key={toast.id}
            toast={toast}
            className={cn(
              "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-xl border border-border bg-card p-4 shadow-lift transition-all duration-200 select-none",
              "data-starting-style:translate-y-3 data-starting-style:opacity-0 data-ending-style:translate-y-2 data-ending-style:opacity-0",
              "data-[type=error]:border-destructive/30",
            )}
          >
            <Toast.Content className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0">{ICONS[type]}</span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <Toast.Title className="text-sm font-semibold text-foreground" />
                <Toast.Description className="text-sm text-muted-foreground" />
              </div>
              <Toast.Close
                aria-label="Dismiss"
                className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </Toast.Close>
            </Toast.Content>
          </Toast.Root>
        );
      })}
    </>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 mx-auto w-[calc(100vw-2rem)] sm:right-6 sm:bottom-6 sm:w-96">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export function useToast() {
  const manager = Toast.useToastManager();
  return React.useMemo(
    () => ({
      toast: ({ title, description, type = "info" }: ToastOptions) => {
        manager.add({ title, description, type, timeout: 5000 });
      },
      success: (title: string, description?: string) =>
        manager.add({ title, description, type: "success", timeout: 5000 }),
      error: (title: string, description?: string) =>
        manager.add({ title, description, type: "error", timeout: 6000 }),
    }),
    [manager],
  );
}
