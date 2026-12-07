"use client";
import { useStaffRoute } from "@/components/admin/use-staff-route";
import { createContext, useContext, useId, useState } from "react";

import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export const UploadActivity = createContext<(busy: boolean) => void>(() => {});

export function Upload({ add }: { add: (url: string) => void }) {
  const { path } = useStaffRoute();
  const id = useId();
  const setFormBusy = useContext(UploadActivity);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Field className="studio-upload">
      <FieldLabel htmlFor={id}>Upload photo</FieldLabel>
      <Input
        id={id}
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
            const res = await fetch(`${path}/images`, {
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
      <FieldDescription role="status">
        {message || "JPEG, PNG or WebP, up to 4 MB."}
      </FieldDescription>
    </Field>
  );
}
