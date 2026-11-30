import { mediaBucket } from "@/lib/cms/firebase";
export async function GET(
  _request: Request,
  { params }: RouteContext<"/media/[id]">,
) {
  const { id } = await params;
  if (!process.env.FIREBASE_STORAGE_BUCKET || !/^[0-9a-f-]{36}\.webp$/.test(id))
    return new Response(null, { status: 404 });
  try {
    const [bytes] = await mediaBucket()
      .file("published/" + id)
      .download();
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    return new Response(null, {
      status: (error as { code?: number }).code === 404 ? 404 : 503,
    });
  }
}
