"use client";

import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { setCover, sendPhotos, deletePhoto, reorderPhotos } from "./actions";
import type { Photo } from "./types";

interface Props {
  propertyId: string;
  initialPhotos: Photo[];
  canSend: boolean;
  canDelete: boolean;
}

export function PhotosManager({ propertyId, initialPhotos, canSend, canDelete }: Props) {
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [selected, setSelected] = useState<File[]>([]);
  const [deleting, setDeleting] = useState<Photo | null>(null);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const apply = (r: ActionResult<Photo[]>) => {
    if (r.ok && r.data) {
      setPhotos(r.data);
      if (r.message) toast.success(r.message);
    } else {
      toast.error(r.message ?? "Não foi possível concluir a operação.");
    }
    return r.ok;
  };

  const send = () =>
    start(async () => {
      if (!selected.length) return;
      const fd = new FormData();
      for (const f of selected) fd.append("images", f);
      if (apply(await sendPhotos(propertyId, fd))) {
        setSelected([]);
        if (inputRef.current) inputRef.current.value = "";
      }
    });

  const move = (index: number, delta: -1 | 1) =>
    start(async () => {
      const destination = index + delta;
      if (destination < 0 || destination >= photos.length) return;
      const ids = photos.map((f) => f.id);
      [ids[index], ids[destination]] = [ids[destination]!, ids[index]!];
      apply(await reorderPhotos(propertyId, ids));
    });

  const cover = (photo: Photo) => start(async () => void apply(await setCover(propertyId, photo.id)));

  const remove = () =>
    start(async () => {
      if (!deleting) return;
      if (apply(await deletePhoto(propertyId, deleting.id))) setDeleting(null);
    });

  return (
    <div className="flex flex-col gap-6">
      {canSend && (
        <section className="rounded-xl border bg-card p-5">
          <header className="mb-3">
            <h2 className="font-semibold">Enviar fotos</h2>
            <p className="text-sm text-muted-foreground">Selecione uma ou mais imagens. Elas entram no fim da ordem; a primeira vira capa se o imóvel ainda não tiver uma.</p>
          </header>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input ref={inputRef} type="file" accept="image/*" multiple aria-label="Imagens" onChange={(e) => setSelected(Array.from(e.target.files ?? []))} className="sm:max-w-md" />
            <Button type="button" onClick={send} disabled={pending || selected.length === 0}>
              <Upload data-icon="inline-start" /> {pending ? "Enviando…" : `Enviar${selected.length ? ` (${selected.length})` : ""}`}
            </Button>
          </div>
        </section>
      )}

      <section>
        <header className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">
            Fotos <span className="text-sm font-normal text-muted-foreground">({photos.length})</span>
          </h2>
        </header>
        {photos.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center text-sm text-muted-foreground">Este imóvel ainda não tem fotos.</div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {photos.map((f, i) => (
              <li key={f.id} className={cn("flex flex-col overflow-hidden rounded-xl border bg-card", f.is_cover && "ring-2 ring-primary")}>
                <div className="relative aspect-[4/3] bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- URL servida pela API; sem otimização do Next. */}
                  <img src={f.thumbnail_url ?? f.image_url} alt={`Foto ${i + 1}`} className="size-full object-cover" loading="lazy" />
                  <span className="absolute top-2 left-2 rounded-md bg-background/90 px-1.5 py-0.5 text-xs font-medium">{i + 1}</span>
                  {f.is_cover && <Badge className="absolute top-2 right-2 gap-1"><Star className="size-3" /> Capa</Badge>}
                </div>
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon-sm" disabled={pending || i === 0} onClick={() => move(i, -1)} aria-label="Mover para cima"><ArrowUp /></Button>
                    <Button type="button" variant="ghost" size="icon-sm" disabled={pending || i === photos.length - 1} onClick={() => move(i, 1)} aria-label="Mover para baixo"><ArrowDown /></Button>
                  </div>
                  <div className="flex gap-1">
                    {!f.is_cover && (
                      <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => cover(f)}>
                        <Star data-icon="inline-start" /> Capa
                      </Button>
                    )}
                    {canDelete && (
                      <Button type="button" variant="ghost" size="icon-sm" className="text-destructive" disabled={pending} onClick={() => setDeleting(f)} aria-label="Excluir foto"><Trash2 /></Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta foto?</AlertDialogTitle>
            <AlertDialogDescription>O arquivo será apagado. Se for a capa, a próxima foto assume.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={pending} className="bg-destructive text-white hover:bg-destructive/90">
              {pending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
