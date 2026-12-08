import React from "react";
import { useNavigate } from "@/lib/navigation";
import { LogOut, Settings, User, ShieldCheck, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/AuthContext";
import { useOrg } from "@/lib/org/OrgContext";
import UserAvatar from "@/components/shared/UserAvatar";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const { membershipRoleName } = useOrg();
  const navigate = useNavigate();
  const name = user?.full_name || "Daniel Reyes";
  const email = user?.email || "daniel.reyes@meridianmech.com";
  const [firstName, ...rest] = name.split(" ");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-1.5 h-9 hover:bg-accent">
          <UserAvatar firstName={firstName} lastName={rest.join(" ")} email={email} size="sm" />
          <div className="hidden md:block text-left min-w-0 max-w-[120px]">
            <p className="text-xs font-medium truncate leading-none">{name}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{membershipRoleName}</p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
          <UserAvatar firstName={firstName} lastName={rest.join(" ")} email={email} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{name}</p>
            <p className="text-xs text-muted-foreground truncate">{email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/admin/team")}>
          <User className="w-4 h-4 mr-2" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/admin/settings")}>
          <Settings className="w-4 h-4 mr-2" /> Company settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/admin/roles")}>
          <ShieldCheck className="w-4 h-4 mr-2" /> Roles & permissions
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => logout()}>
          <LogOut className="w-4 h-4 mr-2" /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}