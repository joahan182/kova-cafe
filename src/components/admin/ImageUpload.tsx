"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Uploads straight to Supabase Storage (bucket "media", admin-only by RLS) and stores the public URL in a hidden field. */
export function ImageUpload({ name, defaultValue, folder }: { name: string; defaultValue?: string | null; folder: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (!TYPES.includes(file.type)) return setError("Usa JPG, PNG, WEBP o AVIF.");
    if (file.size > 8 * 1024 * 1024) return setError("Máximo 8 MB.");
    setBusy(true);
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const sb = supabaseBrowser();
    const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) setError(error.message);
    else setUrl(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
    setBusy(false);
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-4">
        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100 ring-1 ring-ink/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url && <img src={url} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="space-y-2 text-sm">
          <label className="inline-block cursor-pointer rounded-xl bg-ink px-4 py-2 font-semibold text-cream">
            {busy ? "Subiendo…" : url ? "Cambiar foto" : "Subir foto"}
            <input type="file" accept={TYPES.join(",")} onChange={onFile} className="sr-only" disabled={busy} />
          </label>
          {url && <button type="button" onClick={() => setUrl("")} className="block text-red-700 underline">Quitar foto</button>}
          {error && <p className="text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
