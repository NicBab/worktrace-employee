// Global undo queue — integrates with the toast system.
// For reversible low-risk actions: archive, favorite removal, tag removal, assignment removal.
// Uses delayed-commit / compensating-mutation patterns depending on the domain.
//
// Usage:
//   fireUndoableToast({
//     description: "Favorite removed",
//     undo: async () => { /* re-add the favorite */ },
//   });

import { toast } from "@/components/ui/use-toast";
import { ToastAction } from "@/components/ui/toast";

const UNDO_WINDOW_MS = 6000; // 6 seconds to undo

export function fireUndoableToast({ description, undo, undoLabel = "Undo", variant }) {
  let undone = false;

  const handleUndo = async () => {
    if (undone) return;
    undone = true;
    try {
      await undo();
      toast({ description: "Undone", duration: 2000 });
    } catch (err) {
      toast({ description: "Could not undo", variant: "destructive", duration: 3000 });
    }
  };

  toast({
    description,
    variant,
    duration: UNDO_WINDOW_MS,
    action: (
      <ToastAction altText={undoLabel} onClick={handleUndo}>
        {undoLabel}
      </ToastAction>
    ),
  });
}

// For actions that should be performed then offer undo (compensating mutation pattern):
export async function performWithUndo({ description, action, undo, undoLabel }) {
  const result = await action();
  fireUndoableToast({ description, undo: () => undo(result), undoLabel });
  return result;
}