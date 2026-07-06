// hooks/use-professional-toast.js
// The toast API. Two ways to use it:
//   1) Inside a component:  const { toast } = useProfessionalToast();  toast.success("Saved");
//   2) Anywhere (even non-component files like apiClient):  import { toast } ...; toast.error("Oops");
// Signature: toast.success(title, description?, duration?)

import * as React from "react";
import { CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

const DEFAULT_DURATION = 5000;

export function useProfessionalToast() {
  const { toasts, addToast, removeToast, updateToast } = useUIStore();

  const baseToast = React.useCallback(
    ({ title, description, variant = "info", duration = DEFAULT_DURATION }) => {
      const id = addToast({ title, description, variant, duration });
      return {
        id,
        dismiss: () => removeToast(id),
        update: (data) => updateToast(id, data),
      };
    },
    [addToast, removeToast, updateToast]
  );

  const toast = React.useMemo(() => {
    const t = (props) => baseToast(props);
    t.success = (title, description, duration) =>
      baseToast({ title, description, variant: "success", duration });
    t.error = (title, description, duration) =>
      baseToast({ title, description, variant: "error", duration });
    t.warning = (title, description, duration) =>
      baseToast({ title, description, variant: "warning", duration });
    t.info = (title, description, duration) =>
      baseToast({ title, description, variant: "info", duration });
    return t;
  }, [baseToast]);

  return { toasts, toast, dismiss: removeToast };
}

// Static helper for use OUTSIDE React components (e.g. apiClient interceptors).
export const toast = (props) => useUIStore.getState().addToast(props);

toast.success = (title, description, duration) =>
  useUIStore.getState().addToast({
    title,
    description,
    variant: "success",
    duration: duration || DEFAULT_DURATION,
  });

toast.error = (title, description, duration) =>
  useUIStore.getState().addToast({
    title,
    description,
    variant: "error",
    duration: duration || DEFAULT_DURATION,
  });

toast.warning = (title, description, duration) =>
  useUIStore.getState().addToast({
    title,
    description,
    variant: "warning",
    duration: duration || DEFAULT_DURATION,
  });

toast.info = (title, description, duration) =>
  useUIStore.getState().addToast({
    title,
    description,
    variant: "info",
    duration: duration || DEFAULT_DURATION,
  });

export const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};
