import { AdminShell } from "@/components/admin/admin-shell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/cms/auth";
import { db } from "@/lib/cms/firebase";
import "../admin.css";

export const metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};
export default async function Enquiries({
  searchParams,
}: PageProps<"/admin/enquiries">) {
  if (!(await isAdmin())) redirect("/admin");
  const { after } = await searchParams;
  const base = db()
    .collection("enquiries")
    .orderBy("receivedAt", "desc")
    .orderBy("__name__", "desc");
  const cursor =
    typeof after === "string" && /^[\w-]{1,100}$/.test(after)
      ? await db().collection("enquiries").doc(after).get()
      : null;
  const docs = (
    await (cursor?.exists ? base.startAfter(cursor) : base).limit(26).get()
  ).docs;
  return (
    <AdminShell active="enquiries">
      <div className="studio-inbox">
        <h1>Enquiries</h1>
        <article className="studio-panel">
          {!docs.length && <p>No enquiries yet.</p>}
          <Accordion type="single" collapsible>
            {docs.slice(0, 25).map((doc) => {
              const lead = doc.data();
              return (
                <AccordionItem key={doc.id} value={doc.id}>
                  <AccordionTrigger>
                    {lead.name} · {lead.kind} ·{" "}
                    {new Date(lead.receivedAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}{" "}
                    IST
                  </AccordionTrigger>
                  <AccordionContent>
                    <dl className="mt-3 grid gap-2">
                      {[
                        "email",
                        "phone",
                        "subject",
                        "propertyType",
                        "location",
                        "budget",
                        "message",
                      ]
                        .filter((key) => lead[key])
                        .map((key) => (
                          <div key={key}>
                            <dt className="font-semibold capitalize">{key}</dt>
                            <dd>{lead[key]}</dd>
                          </div>
                        ))}
                    </dl>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
          {docs.length > 25 && (
            <Button asChild variant="outline">
              <Link href={`/admin/enquiries?after=${docs[24].id}`}>
                Older enquiries →
              </Link>
            </Button>
          )}
        </article>
      </div>
    </AdminShell>
  );
}
