"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteResource } from "@/lib/actions/crud";

interface Props {
  /** Caminho do recurso na API (ex.: `property-inquiries`). */
  resource: string;
  id: string;
  label?: string;
  /** Rota da listagem para onde voltar após excluir. */
  backHref: string;
  revalidate?: string[];
  description?: string;
}

/** Botão "Excluir" de página de detalhe: confirma em AlertDialog, exclui e volta para a lista. */
export function DeleteButton({ resource, id, label = "este registro", backHref, revalidate, description = "Esta ação não pode ser desfeita." }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();

  const remove = () =>
    start(async () => {
      const r = await deleteResource(resource, id, revalidate ?? [backHref]);
      if (r.ok) {
        toast.success(r.message ?? "Excluído.");
        setOpen(false);
        router.push(backHref);
        router.refresh();
      } else toast.error(r.message ?? "Erro ao excluir.");
    });

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        <Trash2 data-icon="inline-start" /> Excluir
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {label}?</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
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
