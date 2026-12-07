import { notFound } from "next/navigation";
import { validStaffKey } from "@/lib/cms/staff-access";
import { z } from "zod";
import { isAdmin } from "@/lib/cms/auth";
import { catalogue } from "@/lib/cms/store";
import { models, type Section } from "@/lib/cms/models";
import { Workspace } from "./workspace";
import { Login } from "@/components/admin/login";
import type { Field, Entry } from "@/components/admin/record-fields";
import "./admin.css";

export const metadata = {
  title: "Site administration",
  robots: { index: false, follow: false },
};
export default async function AdminPage({
  params,
  searchParams,
}: PageProps<"/staff/[accessKey]">) {
  if (!validStaffKey((await params).accessKey)) notFound();
  if (!(await isAdmin())) return <Login />;
  const { content, revisions } = await catalogue();
  const { section: selected } = await searchParams;
  const section: Section =
    typeof selected === "string" && Object.hasOwn(models, selected)
      ? (selected as Section)
      : "properties";
  const schema: Field = JSON.parse(
    JSON.stringify(z.toJSONSchema(models[section])),
  );
  return (
    <Workspace
      key={section}
      section={section}
      initial={content[section] as Entry[]}
      schema={schema}
      revision={revisions[section] ?? ""}
    />
  );
}
