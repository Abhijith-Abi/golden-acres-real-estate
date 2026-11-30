import { buildMetadata } from "@/lib/seo";
import { getContent } from "./store";

export async function getPageCopy(path: string) {
  return (await getContent()).pages.find((page) => page.path === path);
}

export async function pageMetadata(
  defaults: Parameters<typeof buildMetadata>[0],
) {
  const page = await getPageCopy(defaults.path);
  return buildMetadata({
    ...defaults,
    title: page?.heading || defaults.title,
    description: page?.introduction || defaults.description,
    ogDescription: page?.introduction || defaults.ogDescription,
  });
}
