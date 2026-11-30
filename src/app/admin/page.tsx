import { z } from "zod";
import { isAdmin } from "@/lib/cms/auth";
import { catalogue } from "@/lib/cms/store";
import { models, type Section } from "@/lib/cms/models";
import { Login, Workspace, type Field, type Entry } from "./workspace";
import "./admin.css";

export const metadata = {
  title: "Site administration",
  robots: { index: false, follow: false },
};
export default async function AdminPage() {
  if (!(await isAdmin())) return <Login />;
  const { content, revisions } = await catalogue();
  const schemas = Object.fromEntries(
    Object.entries(models).map(([key, model]) => [
      key,
      JSON.parse(JSON.stringify(z.toJSONSchema(model))),
    ]),
  ) as unknown as Record<Section, Field>;
  return (
    <Workspace
      initial={content as Record<Section, Entry[]>}
      revisions={revisions}
      schemas={schemas}
    />
  );
}
