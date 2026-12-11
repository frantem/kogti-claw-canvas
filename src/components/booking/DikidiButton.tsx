import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DikidiButtonProps {
  widgetId: string;
  children?: ReactNode;
  className?: string;
  variant?: "default" | "secondary" | "outline";
}

export const DikidiButton = ({ 
  widgetId, 
  children = "Записаться",
  className,
  variant = "default"
}: DikidiButtonProps) => {
  const baseStyles = "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  
  const variantStyles = {
    default: "bg-brand hover:bg-brand-dark text-primary-foreground shadow-soft h-12 px-6 py-3 rounded-2xl",
    secondary: "bg-cream/10 hover:bg-cream/20 text-on-image border border-cream/25 hover:border-cream/50",
    outline: "bg-cream/10 hover:bg-cream/20 text-on-image border border-cream/25 hover:border-cream/50"
  };

  return (
    <a
      href={`https://dikidi.net/#widget=${widgetId}`}
      className={cn(baseStyles, variantStyles[variant], className)}
      aria-label="Записаться онлайн"
    >
      {children}
    </a>
  );
};
