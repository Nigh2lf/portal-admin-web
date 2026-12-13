"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteResource } from "@/lib/actions/crud";

interface Props {
  editHref?: string;
  /** Caminho do recurso na API (ex.: `users`) para excluir. */
  resource?: string;
  id: string;
  label?: string;
  revalidate?: string[];
  canEdit?: boolean;
  canDelete?: boolean;
  extras?: React.ReactNode;
}

export function RowActions({ editHref, resource, id, label = "este registro", revalidate = [], canEdit = true, canDelete = true, extras }: Props) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();

  const remove = () =>
    start(async () => {
      if (!resource) return;
      const r = await deleteResource(resource, id, revalidate);
      if (r.ok) {
        toast.success(r.message ?? "Excluído.");
        setConfirm(false);
        router.refresh();
      } else toast.error(r.message ?? "Erro ao excluir.");
    });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Ações">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {editHref && canEdit && (
            <DropdownMenuItem asChild>
              <Link href={editHref}>
                <Pencil /> Editar
              </Link>
            </DropdownMenuItem>
          )}
          {extras}
          {resource && canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirm(true)}>
                <Trash2 /> Excluir
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {label}?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={pending} className="bg-destructive text-white hover:bg-destructive/90">
              {pending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
