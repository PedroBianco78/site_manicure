import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Botões art déco: octogonais (cantos chanfrados), com filete dourado e texto em caixa alta espaçada. */
export const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap text-[0.72rem] font-semibold tracking-[0.18em] uppercase transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-45 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "chamfer chamfer-sm deco-border text-cream [--deco-fill:var(--c-plum)] [--deco-line:var(--c-gold)] hover:-translate-y-0.5 hover:[--deco-fill:color-mix(in_oklab,var(--c-plum)_86%,var(--c-rose))]",
        outline:
          "chamfer chamfer-sm deco-border text-plum [--deco-fill:var(--c-cream)] [--deco-line:var(--c-gold)] hover:-translate-y-0.5 hover:[--deco-fill:var(--c-blush)]",
        light:
          "chamfer chamfer-sm deco-border text-plum [--deco-fill:var(--c-cream)] [--deco-line:var(--c-gold)] hover:-translate-y-0.5 hover:[--deco-fill:white]",
        dark:
          "chamfer chamfer-sm deco-border text-cream [--deco-fill:color-mix(in_oklab,var(--c-plum)_78%,black)] [--deco-line:var(--c-gold)] hover:-translate-y-0.5 hover:[--deco-fill:var(--c-rose)]",
        soft: "chamfer chamfer-sm bg-blush text-plum hover:bg-nude",
        ghost: "rounded-sm text-ink normal-case tracking-normal hover:bg-blush/60",
      },
      size: {
        sm: "h-9 px-5",
        md: "h-11 px-7",
        lg: "h-14 px-9",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";
