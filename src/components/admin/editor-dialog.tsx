"use client";
import { FieldError } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { RecordFields, type Entry, type Field } from "./record-fields";
import { UploadActivity } from "@/app/staff/[accessKey]/upload";
const propertyGroups: Record<string, string[]> = {
  "Listing details": [
    "title",
    "slug",
    "category",
    "location",
    "city",
    "summary",
    "description",
  ],
  "Price and specifications": [
    "price",
    "area",
    "bedrooms",
    "bathrooms",
    "amenities",
    "specifications",
    "availableOptions",
  ],
  "Photos and location": ["images", "floorPlan", "mapEmbedUrl"],
  Publication: ["status", "featured", "sample"],
};
export function EditorDialog({
  draft,
  schema,
  isProperty,
  creating,
  noun,
  description,
  error,
  saving,
  uploading,
  setUploading,
  onChange,
  submit,
  requestClose,
  restoreFocus,
}: {
  draft: Entry | null;
  schema: Field;
  isProperty: boolean;
  creating: boolean;
  noun: string;
  description: string;
  error: string;
  saving: boolean;
  uploading: boolean;
  setUploading: (v: boolean) => void;
  onChange: (v: Entry) => void;
  submit: (e: React.FormEvent) => void;
  requestClose: () => void;
  restoreFocus: () => void;
}) {
  const busy = saving || uploading;
  const groups = isProperty
    ? Object.entries(propertyGroups).map(([name, keys]) => ({
        name,
        field: {
          ...schema,
          properties: Object.fromEntries(
            keys
              .filter((k) => schema.properties?.[k])
              .map((k) => [k, schema.properties![k]]),
          ),
        },
      }))
    : [{ name: "Details", field: schema }];
  return (
    <Dialog
      open={!!draft}
      onOpenChange={(v) => {
        if (!v) requestClose();
      }}
    >
      <DialogContent
        className="studio-editor"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          restoreFocus();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {creating ? "Add" : "Edit"} {noun}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {draft && (
          <form onSubmit={submit}>
            <div className="studio-editor-scroll" data-lenis-prevent>
              <fieldset disabled={busy}>
                <UploadActivity.Provider value={setUploading}>
                  {groups.map((group) => (
                    <RecordFields
                      key={group.name}
                      name={group.name}
                      field={group.field}
                      value={draft}
                      change={(v) => onChange(v as Entry)}
                    />
                  ))}
                </UploadActivity.Provider>
              </fieldset>
            </div>
            <div className="studio-form-foot">
              <FieldError>{error}</FieldError>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={requestClose}
              >
                Cancel
              </Button>
              <Button className="studio-primary" disabled={busy}>
                {uploading
                  ? "Uploading…"
                  : saving
                    ? "Saving…"
                    : "Publish changes"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
