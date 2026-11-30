"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "@/app/admin/upload";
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
export function blank(field: Field): Value {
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

export function RecordFields({
  field,
  name,
  value,
  change,
  optional,
  path = "",
}: {
  field: Field;
  name: string;
  value?: Value;
  change: (v?: Value) => void;
  optional?: boolean;
  path?: string;
}) {
  const schema = field.anyOf?.find((s) => s.type !== "null") ?? field;
  const title = label(name);
  if (schema.properties) {
    const record = (value ?? {}) as Entry;
    return (
      <fieldset data-editor-path={path}>
        <legend>{title}</legend>
        <div className="ga-fields">
          {Object.entries(schema.properties).map(([key, child]) => (
            <RecordFields
              key={key}
              field={child}
              name={key}
              path={path ? path + "." + key : key}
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
            <Textarea
              data-editor-path={path}
              aria-label={title}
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
      <fieldset data-editor-path={path}>
        <legend>{title}</legend>
        {rows.map((row, i) => (
          <div className="ga-row" key={i}>
            <RecordFields
              field={item}
              name={`Item ${i + 1}`}
              path={path + "." + i}
              value={row}
              change={(v) => change(rows.map((r, j) => (j === i ? v! : r)))}
            />
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => change(rows.filter((_, j) => j !== i))}
            >
              Remove item
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => change([...rows, blank(item)])}
        >
          Add item
        </Button>
      </fieldset>
    );
  }
  if (schema.type === "boolean")
    return (
      <label className="ga-check">
        <input
          data-editor-path={path}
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
          data-editor-path={path}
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
          <Textarea data-editor-path={path} aria-label={title} {...props} />
        ) : (
          <Input
            data-editor-path={path}
            aria-label={title}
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
