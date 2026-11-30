"use client";
import { useId } from "react";
import {
  Field as FormField,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { AdminSelect } from "./admin-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "@/app/staff/[accessKey]/upload";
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
  const id = useId();
  const hintId = id + "-hint";
  const schema = field.anyOf?.find((s) => s.type !== "null") ?? field;
  const title = label(name);
  if (schema.properties) {
    const record = (value ?? {}) as Entry;
    return (
      <FieldSet data-editor-path={path}>
        <FieldLegend>{title}</FieldLegend>
        <FieldGroup className="ga-fields">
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
        </FieldGroup>
      </FieldSet>
    );
  }
  if (schema.items) {
    const rows = Array.isArray(value) ? value : [];
    const item = schema.items;
    if (item.type === "string")
      return (
        <FormField className="wide">
          <FieldLabel htmlFor={id}>{title}</FieldLabel>
          <Textarea
            data-editor-path={path}
            id={id}
            aria-describedby={hintId}
            value={rows.join("\n")}
            onChange={(e) =>
              change(e.target.value ? e.target.value.split("\n") : [])
            }
          />
          <FieldDescription id={hintId}>One per line</FieldDescription>
          {name === "images" && (
            <Upload add={(url) => change([...rows.filter(Boolean), url])} />
          )}
        </FormField>
      );
    return (
      <FieldSet data-editor-path={path}>
        <FieldLegend>{title}</FieldLegend>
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
      </FieldSet>
    );
  }
  if (schema.type === "boolean")
    return (
      <FormField orientation="horizontal" className="ga-check">
        <Checkbox
          id={id}
          data-editor-path={path}
          checked={value === true}
          onCheckedChange={(checked) => change(checked === true)}
        />
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
      </FormField>
    );
  if (schema.enum)
    return (
      <FormField>
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
        <AdminSelect
          id={id}
          label={title}
          path={path}
          value={String(value ?? "")}
          options={schema.enum}
          onChange={change}
        />
      </FormField>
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
    <FormField className={long ? "wide" : undefined}>
      <FieldLabel htmlFor={id}>{title}</FieldLabel>
      {long ? (
        <Textarea data-editor-path={path} id={id} {...props} />
      ) : (
        <Input
          data-editor-path={path}
          id={id}
          type={numeric ? "number" : "text"}
          aria-describedby={
            name === "price" && field.anyOf ? hintId : undefined
          }
          step={schema.type === "integer" ? "1" : "any"}
          min={numeric ? 0 : undefined}
          {...props}
        />
      )}
      {name === "price" && field.anyOf && (
        <FieldDescription id={hintId}>
          Leave blank for price on request.
        </FieldDescription>
      )}
      {photo && <Upload add={(url) => change(url)} />}
    </FormField>
  );
}
