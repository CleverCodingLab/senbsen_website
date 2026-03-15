import * as AlertDialog from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

const dropdownMenuItemClass =
  "hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  cancelClassName?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({
  open,
  title = "Delete item?",
  description = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  cancelClassName,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <AlertDialog.AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
    <AlertDialog.AlertDialogContent>
      <AlertDialog.AlertDialogHeader>
        <AlertDialog.AlertDialogTitle>{title}</AlertDialog.AlertDialogTitle>
        <AlertDialog.AlertDialogDescription>{description}</AlertDialog.AlertDialogDescription>
      </AlertDialog.AlertDialogHeader>
      <AlertDialog.AlertDialogFooter>
        <AlertDialog.AlertDialogCancel asChild>
          <Button className={cancelClassName ?? dropdownMenuItemClass} variant="outline">
            {cancelText}
          </Button>
        </AlertDialog.AlertDialogCancel>
        <AlertDialog.AlertDialogAction asChild>
          <Button className="bg-destructive hover:bg-destructive/90 text-white" onClick={onConfirm}>
            {confirmText}
          </Button>
        </AlertDialog.AlertDialogAction>
      </AlertDialog.AlertDialogFooter>
    </AlertDialog.AlertDialogContent>
  </AlertDialog.AlertDialog>
);

export default ConfirmDialog;
