import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent bg-clip-padding text-[0.9375rem] leading-[1.2] font-semibold tracking-[0.01em] whitespace-nowrap transition-all outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-45 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-peacock-hover",
        secondary:
          "border-input-line bg-secondary text-secondary-foreground hover:bg-woven-sand",
        outline:
          "border-input-line bg-transparent text-foreground hover:bg-woven-sand",
        ghost:
          "bg-transparent text-foreground hover:bg-woven-sand",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-chili-hover focus-visible:ring-chili",
        link: "bg-transparent px-0 text-peacock underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5",
        xs: "h-8 gap-1 px-3 text-xs",
        sm: "h-9 gap-1.5 px-4 text-sm",
        lg: "h-12 px-5",
        icon: "size-11",
        "icon-xs": "size-8",
        "icon-sm": "size-11",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
