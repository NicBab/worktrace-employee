import React, { useMemo } from "react";
import { Folder, FolderPlus, MoreVertical, Archive, Trash2, Edit3, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const SYSTEM_FOLDERS = [
  { id: "all", label: "All Documents", icon: "FolderOpen" },
  { id: "unfiled", label: "Unfiled", icon: "Inbox" },
  { id: "recent", label: "Recent", icon: "Clock" },
  { id: "archived", label: "Archived", icon: "Archive" },
];

export default function FolderTree({
  folders = [],
  selectedFolderId = "all",
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onArchiveFolder,
  onDeleteFolder,
  documentCounts = {},
}) {
  // Build tree structure
  const tree = useMemo(() => {
    const rootFolders = folders.filter((f) => !f.parentId);
    const childrenOf = (parentId) => folders.filter((f) => f.parentId === parentId);
    const buildNode = (folder) => ({ ...folder, children: childrenOf(folder.id).map(buildNode) });
    return rootFolders.map(buildNode);
  }, [folders]);

  const renderNode = (folder, depth = 0) => (
    <div key={folder.id}>
      <div
        className={cn(
          "group flex items-center gap-1.5 rounded-lg pr-1.5 text-sm transition-colors cursor-pointer",
          selectedFolderId === folder.id ? "bg-primary/10 text-primary" : "hover:bg-sidebar-accent",
        )}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={() => onSelectFolder(folder.id)}
      >
        <ChevronRight className="w-3 h-3 shrink-0 text-muted-foreground" />
        <Folder className={cn("w-3.5 h-3.5 shrink-0", selectedFolderId === folder.id ? "text-primary" : "text-muted-foreground")} />
        <span className="truncate flex-1 py-1.5">{folder.name}</span>
        {documentCounts[folder.id] > 0 && (
          <span className="text-[10px] text-muted-foreground tabular-nums">{documentCounts[folder.id]}</span>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-sidebar-accent-foreground/10" onClick={(e) => e.stopPropagation()}>
              <MoreVertical className="w-3 h-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => onRenameFolder(folder)}>
              <Edit3 className="w-3.5 h-3.5 mr-2" /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onArchiveFolder(folder)}>
              <Archive className="w-3.5 h-3.5 mr-2" /> Archive
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => onDeleteFolder(folder)}>
              <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {folder.children?.map((child) => renderNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-2 py-2 border-b border-border">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Folders</span>
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onCreateFolder}>
          <FolderPlus className="w-3.5 h-3.5" /> New
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-1 space-y-0.5">
        {SYSTEM_FOLDERS.map((sf) => (
          <button
            key={sf.id}
            onClick={() => onSelectFolder(sf.id)}
            className={cn(
              "flex items-center gap-2 w-full rounded-lg px-2 py-1.5 text-sm transition-colors",
              selectedFolderId === sf.id ? "bg-primary/10 text-primary" : "hover:bg-sidebar-accent text-sidebar-foreground",
            )}
          >
            <Folder className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate flex-1 text-left">{sf.label}</span>
          </button>
        ))}

        {tree.length > 0 && (
          <>
            <p className="px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Custom Folders</p>
            {tree.map((folder) => renderNode(folder))}
          </>
        )}
      </div>
    </div>
  );
}