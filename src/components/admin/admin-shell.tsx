"use client";
import { useStaffRoute } from "@/components/admin/use-staff-route";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  House,
  Building2,
  BriefcaseBusiness,
  MapPin,
  BookOpen,
  Files,
  MessagesSquare,
  Star,
  Camera,
  ListTree,
  Settings2,
  Inbox,
  LogOut,
  PanelLeft,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { labels, type Section } from "@/lib/cms/models";
import { signOut } from "@/app/staff/[accessKey]/actions";

export const sectionIcons = {
  properties: House,
  projects: Building2,
  services: BriefcaseBusiness,
  locations: MapPin,
  propertyTypePages: BookOpen,
  pages: Files,
  generalFaqs: MessagesSquare,
  testimonials: Star,
  instagramPosts: Camera,
  navigation: ListTree,
  settings: Settings2,
  enquiries: Inbox,
};
const groups = [
  {
    name: "Portfolio",
    sections: ["properties", "projects", "locations", "services", "enquiries"],
  },
  {
    name: "Website",
    sections: [
      "pages",
      "propertyTypePages",
      "generalFaqs",
      "testimonials",
      "instagramPosts",
      "navigation",
      "settings",
    ],
  },
] as const;
export function Brand() {
  return (
    <div className="studio-brand">
      <Image src="/brand/logo-mark-dark.png" alt="" width={40} height={40} />
      <span>
        Golden Acres<small>Real Estates</small>
      </span>
    </div>
  );
}
export function AdminShell({
  active,
  action,
  children,
}: {
  active: Section | "enquiries";
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { path } = useStaffRoute();
  const [open, setOpen] = useState(false);
  const title = active === "enquiries" ? "Enquiries" : labels[active];
  const nav = (
    <>
      <Brand />
      <nav className="studio-links" aria-label="Administration">
        {groups.map((group) => (
          <div key={group.name}>
            <p>{group.name}</p>
            {group.sections.map((key) => {
              const Icon = sectionIcons[key];
              return (
                <Link
                  key={key}
                  aria-current={key === active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  href={
                    key === "enquiries"
                      ? `${path}/enquiries`
                      : path + "?section=" + key
                  }
                >
                  <Icon />
                  {key === "enquiries" ? "Enquiries" : labels[key]}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <form className="studio-signout" action={signOut}>
        <Button variant="ghost" type="submit">
          <LogOut /> Sign out
        </Button>
      </form>
    </>
  );
  return (
    <div className="studio-shell">
      <aside className="studio-rail" data-lenis-prevent>
        {nav}
      </aside>
      <div className="studio-main">
        <header className="studio-bar">
          <div>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  className="studio-menu"
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation"
                >
                  <PanelLeft />
                </Button>
              </SheetTrigger>
              <SheetContent
                data-lenis-prevent
                side="left"
                className="studio-drawer"
                aria-describedby={undefined}
              >
                <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                {nav}
              </SheetContent>
            </Sheet>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{title}</strong>
          </div>
          <div className="studio-bar-actions">
            <Button asChild variant="ghost">
              <Link href="/" aria-label="View website">
                <span>View website</span>{" "}
                <ArrowUpRight data-icon="inline-end" />
              </Link>
            </Button>
            {action}
          </div>
        </header>
        <div className="studio-page">{children}</div>
      </div>
    </div>
  );
}
