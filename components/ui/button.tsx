import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  children: React.ReactNode;
}

const variants = {
  primary:   "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200",
  secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm",
  ghost:     "bg-transparent hover:bg-slate-100 text-slate-600",
  danger:    "bg-red-600 hover:bg-red-700 text-white",
  outline:   "bg-transparent hover:bg-emerald-50 text-emerald-700 border border-emerald-200",
};

const sizes = {
  sm:   "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
  md:   "px-4 py-2 text-sm gap-2 rounded-xl",
  lg:   "px-5 py-2.5 text-sm gap-2 rounded-xl",
  icon: "w-8 h-8 rounded-lg",
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={loading || disabled}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />}
      {children}
    </button>
  );
}
