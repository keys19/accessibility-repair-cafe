/** Screenshots on a post: up to four, each with a short description for screen readers. */
export type PostImage = { url: string; alt: string };

export const MAX_IMAGES = 4;
export const IMAGE_PATH = "/storage/v1/object/public/screenshots/";

/** posts_public.images is JSON from the database; keep only well-formed entries. */
export function readImages(json: unknown): PostImage[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((i) =>
    i && typeof i === "object" && typeof (i as PostImage).url === "string"
      ? [{ url: (i as PostImage).url, alt: typeof (i as PostImage).alt === "string" ? (i as PostImage).alt : "" }]
      : [],
  );
}

/** The storage path ("<user id>/<file>") from a public screenshot URL. */
export function storagePath(url: string): string | null {
  const path = url.split(IMAGE_PATH)[1];
  return path ? decodeURIComponent(path) : null;
}
