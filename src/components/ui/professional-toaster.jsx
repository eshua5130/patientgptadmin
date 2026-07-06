"use client";

// Reads the toasts array from the store and renders each one.
// Mount this ONCE (in providers) — it's the "screen" toasts appear on.

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/professional-toast";
import { useUIStore } from "@/store/uiStore";

export function ProfessionalToaster() {
  const { toasts } = useUIStore();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, createdAt, ...props }) {
        return (
          <Toast key={id} id={id} variant={props.variant} duration={props.duration} {...props}>
            <div className="flex-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose id={id} />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
