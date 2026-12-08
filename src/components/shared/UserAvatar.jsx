import React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function UserAvatar({ firstName, lastName, email, name, size = "default", className }) {
  const fn = firstName || (name ? name.split(" ")[0] : "");
  const ln = lastName || (name ? name.split(" ")[1] : "");
  const sizes = {
    sm: "h-6 w-6 text-[10px]",
    default: "h-8 w-8 text-xs",
    md: "h-9 w-9 text-xs",
    lg: "h-10 w-10 text-sm",
  };
  return (
    <Avatar className={cn(sizes[size], "border border-border", className)}>
      <AvatarFallback className="bg-primary/10 text-primary font-medium">
        {initials(fn, ln, email)}
      </AvatarFallback>
    </Avatar>
  );
}