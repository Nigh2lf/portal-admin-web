import type { FieldValues, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import type { ActionResult } from "@/lib/api/types";

/** Trata o `ActionResult` de um formulário: toast + erros nos campos; devolve `true` em sucesso. */
export function handleResult<T extends FieldValues>(r: ActionResult<unknown>, setError: UseFormSetError<T>, onSave: () => void): boolean {
  if (r.ok) {
    toast.success(r.message ?? "Salvo.");
    onSave();
    return true;
  }
  applyErrors(setError, r);
  toast.error(errorMessage(r));
  return false;
}
