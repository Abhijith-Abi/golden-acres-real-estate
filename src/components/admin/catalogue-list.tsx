"use client";
import Image from "next/image";
import { useState } from "react";
import {
  LayoutGrid,
  List,
  Layers,
  MapPin,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { labels, type Section } from "@/lib/cms/models";
import { formatPrice } from "@/lib/utils";
import { sectionIcons } from "./admin-shell";
import type { Entry } from "./record-fields";

export const entryTitle = (row: Entry) =>
  String(
    row.title ||
      row.name ||
      row.navLabel ||
      row.label ||
      row.alt ||
      row.question ||
      row.path ||
      "Business details and site imagery",
  );
const display = (text: unknown) => String(text || "").replaceAll("-", " ");
function Thumbnail({
  src,
  section,
  large = false,
}: {
  src: unknown;
  section: Section;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const Icon = sectionIcons[section];
  return (
    <div className="studio-thumb">
      {typeof src === "string" && src && !failed ? (
        <Image
          fill
          sizes={
            large
              ? "(max-width: 620px) 100vw, (max-width: 1200px) 45vw, 30vw"
              : "64px"
          }
          src={src}
          alt=""
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon />
      )}
    </div>
  );
}
export function PortfolioStats({ rows }: { rows: Entry[] }) {
  const available = rows.filter((row) => row.status === "available").length;
  const featured = rows.filter((row) => row.featured).length;
  return (
    <p className="studio-summary">
      <span>
        <b>{rows.length}</b> listings
      </span>
      <span>
        <b>{available}</b> available
      </span>
      <span>
        <b>{featured}</b> featured
      </span>
    </p>
  );
}

function RecordActions({
  title,
  edit,
  remove,
}: {
  title: string;
  edit: () => void;
  remove?: () => void;
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        title="Edit"
        aria-label={"Edit " + title}
        onClick={edit}
      >
        <Pencil />
      </Button>
      {remove && (
        <Button
          variant="ghost"
          size="icon"
          title="Delete"
          aria-label={"Delete " + title}
          onClick={remove}
        >
          <Trash2 />
        </Button>
      )}
    </>
  );
}
export function CatalogueList({
  section,
  rows,
  onEdit,
  onDelete,
}: {
  section: Section;
  rows: Entry[];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("");
  const [view, setView] = useState<"gallery" | "list">("gallery");
  const property = section === "properties";
  const filtered = rows
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row }) =>
        [entryTitle(row), row.location, row.category, row.slug, row.path]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (!status || row.status === status),
    );
  return (
    <section className="studio-panel" data-gallery={property && view === "gallery" || undefined}>
      <div className="studio-toolbar">
        <div className="studio-search">
          <Search />
          <Input
            type="search"
            aria-label={"Search " + labels[section]}
            placeholder={"Search " + labels[section].toLowerCase() + "…"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {property && (
          <div className="studio-view-tools">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {["available", "sold", "rented", "coming-soon"].map((s) => (
                <option key={s} value={s}>
                  {display(s)}
                </option>
              ))}
            </select>
            <div
              className="studio-view-switch"
              role="group"
              aria-label="Catalogue view"
            >
              {(["gallery", "list"] as const).map((mode) => {
                const Icon = mode === "gallery" ? LayoutGrid : List;
                return (
                  <Button
                    variant="ghost"
                    size="icon"
                    key={mode}
                    aria-pressed={view === mode}
                    aria-label={
                      mode === "gallery" ? "Gallery view" : "List view"
                    }
                    title={mode === "gallery" ? "Gallery view" : "List view"}
                    onClick={() => setView(mode)}
                  >
                    <Icon />
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {filtered.length && property && view === "gallery" ? (
        <ul className="studio-gallery">
          {filtered.map(({ row, index }) => {
            const title = entryTitle(row),
              photo = Array.isArray(row.images) ? row.images[0] : null;
            return (
              <li key={String(row.slug)}>
                <article className="studio-listing">
                  <div className="studio-listing-photo">
                    <Thumbnail section={section} src={photo} large />
                    <Badge
                      variant="outline"
                      className="studio-gallery-status"
                      data-status={String(row.status)}
                    >
                      {display(row.status)}
                    </Badge>
                  </div>
                  <div className="studio-listing-info">
                    <small>
                      <MapPin size={13} />
                      {String(row.location)}
                      {row.sample === true && " · Sample"}
                    </small>
                    <h2>
                      <button onClick={() => onEdit(index)}>{title}</button>
                    </h2>
                  </div>
                  <footer>
                    <strong>
                      {formatPrice(row.price as number | null) ||
                        "Price on request"}
                    </strong>
                    <div className="studio-row-actions">
                      <RecordActions
                        title={title}
                        edit={() => onEdit(index)}
                        remove={() => onDelete(index)}
                      />
                    </div>
                  </footer>
                </article>
              </li>
            );
          })}
        </ul>
      ) : filtered.length ? (
        <table className={"studio-table " + (property ? "is-property" : "")}>
          <thead>
            <tr>
              <th>{property ? "Property" : "Entry"}</th>
              {property && (
                <>
                  <th>Price</th>
                  <th>Status</th>
                </>
              )}
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(({ row, index }) => {
              const title = entryTitle(row),
                photo = Array.isArray(row.images) ? row.images[0] : row.image;
              return (
                <tr key={index}>
                  <td>
                    <div className="studio-record">
                      <Thumbnail
                        key={String(photo)}
                        section={section}
                        src={photo}
                      />
                      <div>
                        <button
                          type="button"
                          className="studio-record-title"
                          onClick={() => onEdit(index)}
                        >
                          {title}
                        </button>
                        {row.location ? (
                          <small>
                            <MapPin size={13} />
                            {String(row.location)}
                            {row.sample === true && " · Sample"}
                          </small>
                        ) : row.slug ? (
                          <small>/{String(row.slug)}</small>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  {property && (
                    <>
                      <td className="studio-price">
                        {formatPrice(row.price as number | null) ||
                          "Price on request"}
                      </td>
                      <td className="studio-state">
                        <Badge
                          variant="outline"
                          data-status={String(row.status)}
                        >
                          {display(row.status)}
                        </Badge>
                      </td>
                    </>
                  )}
                  <td className="studio-row-actions">
                    <RecordActions
                      title={title}
                      edit={() => onEdit(index)}
                      remove={
                        section === "settings"
                          ? undefined
                          : () => onDelete(index)
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="studio-empty">
          <Layers />
          <h2>{rows.length ? "No matching entries" : "No entries yet"}</h2>
          {rows.length > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("");
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      )}
      <footer className="studio-count">
        {filtered.length} of {rows.length} {property ? "listings" : "entries"}
      </footer>
    </section>
  );
}
