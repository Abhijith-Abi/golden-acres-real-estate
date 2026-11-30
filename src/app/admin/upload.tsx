"use client";
import { createContext, useContext, useState } from "react";

export const UploadActivity = createContext<(busy: boolean) => void>(() => {});

export function Upload({ add }: { add: (url: string) => void }) {
  const setFormBusy = useContext(UploadActivity);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <label>
      Upload photo
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          if (file.size > 4 * 1024 * 1024) {
            setMessage("Choose an image under 4 MB.");
            return;
          }
          setFormBusy(true);
          setBusy(true);
          setMessage("Uploading…");
          try {
            const res = await fetch("/api/admin/images", {
              method: "POST",
              body: file,
            });
            const data = await res.json();
            if (res.ok) {
              add(data.url);
              setMessage("Photo added to draft.");
            } else setMessage(data.error);
          } catch {
            setMessage("Upload failed. Please try again.");
          } finally {
            setFormBusy(false);
            setBusy(false);
          }
        }}
      />
      <small aria-live="polite">{message}</small>
    </label>
  );
}
