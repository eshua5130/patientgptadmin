"use client";

import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva } from "class-variance-authority";
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-[72px] left-1/2 z-[100] flex max-h-screen w-full -translate-x-1/2 flex-col gap-2 p-4 md:max-w-[500px]",
      className
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border p-5 pr-10 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] backdrop-blur-md bg-white/95 border-gray-100",
  {
    variants: {
      variant: {
        default: "bg-white/95 text-slate-900",
        success:
          "border-emerald-100 bg-emerald-50/50 text-emerald-900 [&>div>svg]:text-emerald-600",
        error: "border-red-100 bg-red-50/50 text-red-900 [&>div>svg]:text-red-600",
        warning:
          "border-amber-100 bg-amber-50/50 text-amber-900 [&>div>svg]:text-amber-600",
        info: "border-sky-100 bg-sky-50/50 text-sky-900 [&>div>svg]:text-sky-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Toast = React.forwardRef(
  ({ className, variant, duration = 5000, id, ...props }, ref) => {
    const [progress, setProgress] = React.useState(100);
    const [isPaused, setIsPaused] = React.useState(false);
    const { removeToast } = useUIStore();

    React.useEffect(() => {
      if (isPaused) return;

      const interval = setInterval(() => {
        let shouldRemove = false;
        setProgress((prev) => {
          const step = 100 / (duration / 50);
          const next = prev - step;

          if (next <= 0) {
            shouldRemove = true;
            return 0;
          }
          return next;
        });

        if (shouldRemove) {
          clearInterval(interval);
          removeToast(id);
        }
      }, 50);

      return () => clearInterval(interval);
    }, [duration, isPaused, id, removeToast]);

    const getIcon = () => {
      switch (variant) {
        case "success":
          return <CheckCircle2 className="h-5 w-5 flex-shrink-0" />;
        case "error":
          return <AlertCircle className="h-5 w-5 flex-shrink-0" />;
        case "warning":
          return <AlertTriangle className="h-5 w-5 flex-shrink-0" />;
        case "info":
          return <Info className="h-5 w-5 flex-shrink-0" />;
        default:
          return null;
      }
    };

    const getProgressColor = () => {
      switch (variant) {
        case "success":
          return "bg-emerald-600";
        case "error":
          return "bg-rose-600";
        case "warning":
          return "bg-amber-500";
        case "info":
          return "bg-sky-600";
        default:
          return "bg-slate-600";
      }
    };

    return (
      <ToastPrimitives.Root
        ref={ref}
        className={cn(
          toastVariants({ variant }),
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full transition-all duration-300",
          className
        )}
        duration={duration}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        {...props}
      >
        <div className="flex items-start gap-4">
          <div className="mt-1">{getIcon()}</div>
          <div className="flex-1 min-w-0">{props.children}</div>
        </div>

        {/* Progress bar that counts the toast down */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5">
          <div
            className={cn(
              "h-full transition-all duration-50 ease-linear rounded-r-full",
              getProgressColor()
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </ToastPrimitives.Root>
    );
  }
);
Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
      className
    )}
    {...props}
  />
));
ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastClose = React.forwardRef(({ className, id, ...props }, ref) => {
  const { removeToast } = useUIStore();
  return (
    <ToastPrimitives.Close
      ref={ref}
      className={cn(
        "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100",
        className
      )}
      toast-close=""
      onClick={() => id && removeToast(id)}
      {...props}
    >
      <X className="h-4 w-4" />
    </ToastPrimitives.Close>
  );
});
ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn("text-sm font-semibold", className)}
    {...props}
  />
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn("text-sm opacity-90", className)}
    {...props}
  />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
};
