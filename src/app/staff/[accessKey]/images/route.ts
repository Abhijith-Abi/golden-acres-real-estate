import { randomUUID } from "node:crypto";
import { validStaffKey } from "@/lib/cms/staff-access";
import sharp from "sharp";
import { isAdmin } from "@/lib/cms/auth";
import { mediaBucket } from "@/lib/cms/firebase";

export async function POST(
  request: Request,
  { params }: RouteContext<"/staff/[accessKey]/images">,
) {
  if (!validStaffKey((await params).accessKey))
    return new Response(null, { status: 404 });
  if (!(await isAdmin()))
    return Response.json(
      { error: "Sign in to upload photos." },
      { status: 401 },
    );
  const origin = request.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== request.headers.get("host"))
    return new Response(null, { status: 403 });
  if (!process.env.FIREBASE_STORAGE_BUCKET)
    return Response.json(
      {
        error:
          "Configure FIREBASE_STORAGE_BUCKET to upload photos, or paste an image URL.",
      },
      { status: 503 },
    );
  const max = 4 * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > max)
    return Response.json(
      { error: "Choose an image under 4 MB." },
      { status: 413 },
    );
  const file = Buffer.from(await request.arrayBuffer());
  if (file.length > max)
    return Response.json(
      { error: "Choose an image under 4 MB." },
      { status: 413 },
    );
  let encoded: Buffer;
  try {
    const image = sharp(file, { limitInputPixels: 45000000 });
    const { format } = await image.metadata();
    if (!["jpeg", "webp", "png"].includes(format ?? "")) throw new Error();
    encoded = await image
      .rotate()
      .resize({ width: 2400, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return Response.json(
      { error: "Choose a JPEG, PNG or WebP photo." },
      { status: 422 },
    );
  }
  const id = randomUUID() + ".webp";
  try {
    await mediaBucket()
      .file("published/" + id)
      .save(encoded, { contentType: "image/webp", resumable: false });
    return Response.json({ url: "/media/" + id });
  } catch {
    return Response.json(
      { error: "Photo storage is unavailable." },
      { status: 503 },
    );
  }
}
