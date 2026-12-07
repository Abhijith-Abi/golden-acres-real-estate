"use client";
import { useStaffRoute } from "@/components/admin/use-staff-route";
import { useRef, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorDialog } from "@/components/admin/editor-dialog";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  CatalogueList,
  entryTitle,
  PortfolioStats,
} from "@/components/admin/catalogue-list";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  blank,
  type Entry,
  type Field,
} from "@/components/admin/record-fields";
import { labels, type Section } from "@/lib/cms/models";
import { saveSection } from "./actions";

const nouns: Record<Section, string> = {
  properties: "property",
  projects: "project",
  services: "service",
  locations: "location",
  propertyTypePages: "guide",
  generalFaqs: "FAQ",
  testimonials: "testimonial",
  instagramPosts: "post",
  navigation: "link",
  settings: "site settings",
  pages: "page",
};
export function Workspace({
  initial,
  revision,
  schema,
  section,
}: {
  initial: Entry[];
  revision: string;
  schema: Field;
  section: Section;
}) {
  const { accessKey } = useStaffRoute();
  const [rows, setRows] = useState(initial),
    [version, setVersion] = useState(revision),
    [draft, setDraft] = useState<Entry | null>(null),
    [index, setIndex] = useState(-1);
  const [remove, setRemove] = useState<number | null>(null),
    [discard, setDiscard] = useState(false),
    [dirty, setDirty] = useState(false);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [saving, start] = useTransition(),
    [uploading, setUploading] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const busy = saving || uploading,
    noun = nouns[section];
  function edit(i: number) {
    opener.current = document.activeElement as HTMLElement;
    setIndex(i);
    setDraft(i < 0 ? (blank(schema) as Entry) : rows[i]);
    setError("");
    setNotice("");
    setDirty(false);
  }
  function requestClose() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else setDraft(null);
  }
  function publish(next: Entry[], deleted = false) {
    setError("");
    start(async () => {
      try {
        const result = await saveSection(accessKey, section, next, version);
        if ("error" in result) {
          setError(result.error || "Save failed.");
          if ("fieldPath" in result && result.fieldPath) {
            const target = document.querySelector<HTMLElement>(
              `[data-editor-path="${CSS.escape(result.fieldPath)}"]`,
            );
            target?.scrollIntoView({ block: "center" });
            (target?.matches("fieldset")
              ? target.querySelector<HTMLElement>(
                  "input,textarea,select,button",
                )
              : target
            )?.focus();
          }
          return;
        }
        setVersion(result.revision);
        setRows(next);
        setDraft(null);
        setRemove(null);
        setDirty(false);
        setNotice(deleted ? "Entry deleted." : "Changes published.");
      } catch {
        setError("Could not save changes. Please try again.");
      }
    });
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || busy) return;
    const entry = { ...draft };
    if ("slug" in entry && !entry.slug)
      entry.slug = String(entry.title || entry.name || entry.navLabel || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if ("seoTitle" in entry && !entry.seoTitle) entry.seoTitle = entry.heading;
    if ("seoDescription" in entry && !entry.seoDescription)
      entry.seoDescription = entry.lede;
    publish(
      index < 0
        ? [...rows, entry]
        : rows.map((item, i) => (i === index ? entry : item)),
    );
  }
  return (
    <AdminShell
      active={section}
      action={
        section !== "settings" && (
          <Button className="studio-primary" onClick={() => edit(-1)}>
            <Plus data-icon="inline-start" />
            Add {noun}
          </Button>
        )
      }
    >
      <div className="studio-heading">
        <h1>{labels[section]}</h1>
        {section === "properties" && <PortfolioStats rows={rows} />}
      </div>
      <div className="studio-notice" role="status">
        {notice}
      </div>
      <CatalogueList
        section={section}
        rows={rows}
        onEdit={edit}
        onDelete={(i) => {
          setError("");
          setNotice("");
          setRemove(i);
        }}
      />
      <EditorDialog
        draft={draft}
        schema={schema}
        isProperty={section === "properties"}
        creating={index < 0}
        noun={noun}
        description={
          index < 0
            ? "Publish this entry to the website."
            : entryTitle(rows[index] || {})
        }
        error={error}
        saving={saving}
        uploading={uploading}
        setUploading={setUploading}
        onChange={(v) => {
          setDraft(v);
          setDirty(true);
        }}
        submit={submit}
        requestClose={requestClose}
        restoreFocus={() => opener.current?.focus({ preventScroll: true })}
      />
      <ConfirmDialog
        open={remove !== null}
        title={"Delete " + noun + "?"}
        description={
          remove === null
            ? ""
            : "“" +
              entryTitle(rows[remove]) +
              "” will be removed from the website."
        }
        action="Delete entry"
        busy={saving}
        error={error}
        onCancel={() => setRemove(null)}
        onConfirm={() => {
          if (remove !== null)
            publish(
              rows.filter((_, i) => i !== remove),
              true,
            );
        }}
      />
      <ConfirmDialog
        open={discard}
        title="Discard changes?"
        description="Your unpublished edits will be lost."
        action="Discard changes"
        busy={false}
        onCancel={() => setDiscard(false)}
        onConfirm={() => {
          setDiscard(false);
          setDraft(null);
          setDirty(false);
        }}
      />
    </AdminShell>
  );
}
