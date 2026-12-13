"use client";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const PLACEHOLDER = "/placeholder.svg";
const MAX_BYTES = 3 * 1024 * 1024;

/** Picks an image, uploads it right away (POST /admin/upload) and reports the resulting URL. */
export function ImageUploader({ value, onChange, label = "Image" }: { value: string; onChange: (url: string) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file?: File) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return void toast.error("Format non pris en charge (JPG, PNG ou WebP)");
    if (file.size > MAX_BYTES) return void toast.error("Image trop lourde (3 Mo maximum)");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/admin/upload", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message ?? "Échec du téléversement");
      onChange(json.url);
      toast.success("Image téléversée", { description: "Elle sera appliquée à l'enregistrement." });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec du téléversement");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-1.5 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value || PLACEHOLDER} alt="" className="size-28 shrink-0 rounded-xl border border-border bg-muted/40 object-contain p-2" />
        <div className="flex flex-col items-start gap-2">
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold transition hover:border-primary hover:text-primary disabled:opacity-60">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {value && value !== PLACEHOLDER ? "Changer l'image" : "Choisir une image"}
          </button>
          {value && value !== PLACEHOLDER && (
            <button type="button" onClick={() => onChange(PLACEHOLDER)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-destructive">
              <Trash2 className="size-3.5" />Retirer
            </button>
          )}
          <p className="text-xs text-muted-foreground">JPG, PNG ou WebP · 3 Mo maximum</p>
        </div>
      </div>
    </div>
  );
}
