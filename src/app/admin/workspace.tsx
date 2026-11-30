"use client";
import Link from "next/link";
import { Upload, UploadActivity } from "./upload";
import { useState, useTransition } from "react";
import { labels, type Section } from "@/lib/cms/models";
import { saveSection, signIn, signOut } from "./actions";

export type Value = string | number | boolean | null | Value[] | Entry;
export interface Entry {
  [key: string]: Value;
}
export interface Field {
  pattern?: string;
  type?: string;
  properties?: Record<string, Field>;
  items?: Field;
  enum?: string[];
  anyOf?: Field[];
  required?: string[];
}
type Records = Record<Section, Entry[]>;
const names: Record<string, string> = {
  price: "Asking price (INR)",
  slug: "URL slug",
  builtUp: "Built-up area",
  seoTitle: "SEO title",
  seoDescription: "SEO description",
  sample: "Sample listing (exclude from search)",
  images: "Photos",
  mapEmbedUrl: "Google Maps embed URL",
  href: "Link",
  isCurrent: "Current option",
};
const label = (key: string) =>
  names[key] ||
  key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
function blank(field: Field): Value {
  if (field.anyOf) return null;
  if (field.properties)
    return Object.fromEntries(
      (field.required ?? []).map((k) => [k, blank(field.properties![k])]),
    );
  if (field.items) return [];
  if (field.enum) return field.enum[0];
  if (field.type === "boolean") return false;
  if (field.type === "number" || field.type === "integer") return null;
  return "";
}

function Input({
  field,
  name,
  value,
  change,
  optional,
}: {
  field: Field;
  name: string;
  value?: Value;
  change: (v?: Value) => void;
  optional?: boolean;
}) {
  const schema = field.anyOf?.find((s) => s.type !== "null") ?? field;
  const title = label(name);
  if (schema.properties) {
    const record = (value ?? {}) as Entry;
    return (
      <fieldset>
        <legend>{title}</legend>
        <div className="ga-fields">
          {Object.entries(schema.properties).map(([key, child]) => (
            <Input
              key={key}
              field={child}
              name={key}
              value={record[key]}
              optional={!schema.required?.includes(key)}
              change={(next) => {
                const updated = { ...record };
                if (next === undefined) delete updated[key];
                else updated[key] = next;
                change(updated);
              }}
            />
          ))}
        </div>
      </fieldset>
    );
  }
  if (schema.items) {
    const rows = Array.isArray(value) ? value : [];
    const item = schema.items;
    if (item.type === "string")
      return (
        <div className="wide">
          <label className="wide">
            {title} <small>One per line</small>
            <textarea
              value={rows.join("\n")}
              onChange={(e) =>
                change(e.target.value ? e.target.value.split("\n") : [])
              }
            />
          </label>
          {name === "images" && (
            <Upload add={(url) => change([...rows.filter(Boolean), url])} />
          )}
        </div>
      );
    return (
      <fieldset>
        <legend>{title}</legend>
        {rows.map((row, i) => (
          <div className="ga-row" key={i}>
            <Input
              field={item}
              name={`Item ${i + 1}`}
              value={row}
              change={(v) => change(rows.map((r, j) => (j === i ? v! : r)))}
            />
            <button
              type="button"
              onClick={() => change(rows.filter((_, j) => j !== i))}
            >
              Remove item
            </button>
          </div>
        ))}
        <button type="button" onClick={() => change([...rows, blank(item)])}>
          Add item
        </button>
      </fieldset>
    );
  }
  if (schema.type === "boolean")
    return (
      <label className="ga-check">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(e) => change(e.target.checked)}
        />
        {title}
      </label>
    );
  if (schema.enum)
    return (
      <label>
        {title}
        <select
          value={String(value ?? "")}
          onChange={(e) => change(e.target.value)}
        >
          {schema.enum.map((opt) => (
            <option key={opt}>{opt}</option>
          ))}
        </select>
      </label>
    );
  const numeric = ["integer", "number"].includes(schema.type ?? "");
  const long = [
    "introduction",
    "summary",
    "description",
    "answer",
    "quote",
    "lede",
    "seoDescription",
  ].includes(name);
  const props = {
    value: String(value ?? ""),
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
      change(
        e.target.value === ""
          ? optional
            ? undefined
            : numeric
              ? null
              : ""
          : numeric
            ? Number(e.target.value)
            : e.target.value,
      ),
  };
  const photo =
    schema.type === "string" &&
    (name === "image" ||
      name === "floorPlan" ||
      schema.pattern?.includes("unsplash"));
  return (
    <div className={long ? "wide" : ""}>
      <label className={long ? "wide" : ""}>
        {title}
        {name === "price" && field.anyOf && (
          <small> Leave blank for price on request</small>
        )}
        {long ? (
          <textarea {...props} />
        ) : (
          <input
            type={numeric ? "number" : "text"}
            step={schema.type === "integer" ? "1" : "any"}
            min={numeric ? 0 : undefined}
            {...props}
          />
        )}
      </label>
      {photo && <Upload add={(url) => change(url)} />}
    </div>
  );
}

export function Login() {
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  return (
    <section className="ga-admin">
      <form
        className="ga-login"
        action={(form) =>
          start(async () => {
            setMessage(await signIn(form));
          })
        }
      >
        <p className="eyebrow">Golden Acres</p>
        <h1>Admin sign-in</h1>
        <label>
          Email address
          <input type="email" autoComplete="username" required name="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            name="password"
          />
        </label>
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p role="status">{message}</p>
      </form>
    </section>
  );
}

export function Workspace({
  initial,
  revisions,
  schemas,
}: {
  initial: Records;
  revisions: Partial<Record<Section, string>>;
  schemas: Record<Section, Field>;
}) {
  const [records, setRecords] = useState(initial);
  const [versions, setVersions] = useState(revisions);
  const [section, setSection] = useState<Section>("properties");
  const [index, setIndex] = useState(-1);
  const [draft, setDraft] = useState<Entry | null>(null);
  const [message, setMessage] = useState("");
  const [saving, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const busy = saving || uploading;
  const rows = records[section];
  function select(key: Section) {
    if (draft && !window.confirm("Discard this open draft?")) return;
    setSection(key);
    setDraft(null);
    setMessage("");
  }
  function publish(next: Entry[]) {
    start(async () => {
      try {
        const result = await saveSection(
          section,
          next,
          versions[section] ?? "",
        );
        if ("error" in result) {
          setMessage(result.error ?? "Save failed.");
          return;
        }
        setRecords({ ...records, [section]: next });
        setVersions({ ...versions, [section]: result.revision });
        setDraft(null);
        setMessage("Published to the website.");
      } catch {
        setMessage("Save failed. Your draft is still open.");
      }
    });
  }
  return (
    <section className="ga-admin">
      <div className="ga-wrap">
        <header>
          <div>
            <p className="eyebrow">Golden Acres</p>
            <h1>Site administration</h1>
          </div>
          <Link href="/admin/enquiries">Enquiries</Link>
          <form action={signOut}>
            <button>Sign out</button>
          </form>
        </header>
        <div className="ga-grid">
          <nav aria-label="Content sections">
            {(Object.keys(labels) as Section[]).map((key) => (
              <button
                key={key}
                disabled={busy}
                aria-current={section === key ? "page" : undefined}
                onClick={() => select(key)}
              >
                {labels[key]} <span>{records[key].length}</span>
              </button>
            ))}
          </nav>
          <UploadActivity.Provider value={setUploading}>
            <article>
              <header>
                <h2>{labels[section]}</h2>
                {!draft && section !== "settings" && (
                  <button
                    className="primary"
                    onClick={() => {
                      setIndex(-1);
                      setDraft(blank(schemas[section]) as Entry);
                      setMessage("");
                    }}
                  >
                    Add entry
                  </button>
                )}
              </header>
              <p aria-live="polite">{message}</p>
              {draft ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const entry = { ...draft };
                    if ("slug" in entry && !entry.slug)
                      entry.slug = String(
                        entry.title || entry.name || entry.navLabel || "",
                      )
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "");
                    if ("seoTitle" in entry && !entry.seoTitle)
                      entry.seoTitle = entry.heading;
                    if ("seoDescription" in entry && !entry.seoDescription)
                      entry.seoDescription = entry.lede;
                    publish(
                      index < 0
                        ? [...rows, entry]
                        : rows.map((row, i) => (i === index ? entry : row)),
                    );
                  }}
                >
                  <fieldset disabled={busy}>
                    <Input
                      name={index < 0 ? "New entry" : "Edit entry"}
                      field={schemas[section]}
                      value={draft}
                      change={(v) => setDraft(v as Entry)}
                    />
                    <div className="ga-actions">
                      <button className="primary" disabled={busy}>
                        {busy ? "Saving…" : "Publish changes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(null);
                          setMessage("");
                        }}
                      >
                        Cancel
                      </button>
                      {index >= 0 && section !== "settings" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Delete this entry from the website?"))
                              publish(rows.filter((_, i) => i !== index));
                          }}
                        >
                          Delete entry
                        </button>
                      )}
                    </div>
                  </fieldset>
                </form>
              ) : (
                <ul>
                  {rows.map((item, i) => (
                    <li key={i}>
                      <div>
                        <strong>
                          {String(
                            item.title ||
                              item.name ||
                              item.navLabel ||
                              item.label ||
                              item.alt ||
                              item.question ||
                              item.path ||
                              "Business details and site imagery",
                          )}
                        </strong>
                        {section === "properties" && (
                          <small>
                            {item.price == null
                              ? "Price on request"
                              : new Intl.NumberFormat("en-IN", {
                                  style: "currency",
                                  currency: "INR",
                                  maximumFractionDigits: 0,
                                }).format(Number(item.price))}{" "}
                            · {String(item.status)}
                          </small>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setIndex(i);
                          setDraft(item);
                          setMessage("");
                        }}
                      >
                        Edit
                      </button>
                    </li>
                  ))}
                  {!rows.length && <li>No entries yet.</li>}
                </ul>
              )}
            </article>
          </UploadActivity.Provider>
        </div>
      </div>
    </section>
  );
}
