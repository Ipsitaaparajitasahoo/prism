"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "text-foreground text-xs font-medium tracking-wide uppercase",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
