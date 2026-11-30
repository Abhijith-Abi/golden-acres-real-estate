"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const captions: Record<string, string> = {
  "house-villa": "House / villa",
  "land-plot": "Land / plot",
  "coming-soon": "Coming soon",
  "sq.ft": "sq.ft",
  all: "All statuses",
};
function caption(option: string) {
  return (
    captions[option] ??
    option.replace(/^[a-z]/, (letter) => letter.toUpperCase())
  );
}
export function AdminSelect({
  id,
  label,
  path,
  value,
  options,
  onChange,
}: {
  id?: string;
  label: string;
  path?: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-label={label} data-editor-path={path}>
        <SelectValue placeholder="Choose an option" />
      </SelectTrigger>
      <SelectContent
        className="studio-options"
        align="start"
        collisionPadding={12}
        data-lenis-prevent
      >
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {caption(option)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
