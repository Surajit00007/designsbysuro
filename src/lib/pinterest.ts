import { z } from "zod";

const apiBaseUrl = "https://api.pinterest.com/v5";
const pinterestUsername = "surajit_unfiltered";
const pageSize = "100";
const cacheSeconds = 1800;

const AccountSchema = z.object({
  id: z.string(),
  username: z.string(),
});

const BoardSchema = z.object({
  id: z.string(),
  owner: z.object({ id: z.string() }).nullable().optional(),
});

const ImageSchema = z.object({
  url: z.string().url(),
}).passthrough();

const ImagesSchema = z.record(z.string(), ImageSchema);

const PinSchema = z.object({
  id: z.string(),
  title: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
  is_owner: z.boolean().optional(),
  parent_pin_id: z.string().nullable().optional(),
  media: z.object({
    images: ImagesSchema.nullable().optional(),
    cover_image_url: z.string().url().nullable().optional(),
    items: z.array(z.object({
      images: ImagesSchema.nullable().optional(),
    }).passthrough()).optional(),
  }).passthrough().nullable().optional(),
}).passthrough();

const PageSchema = <T extends z.ZodType>(itemSchema: T) => z.object({
  items: z.array(itemSchema),
  bookmark: z.string().nullable().optional(),
});

type PinterestPin = z.infer<typeof PinSchema>;

export type PinterestCreatedPin = {
  id: string;
  title: string;
  imageUrl: string;
  createdAt: string;
};

export function isPinterestCreatedPin(pin: { is_owner?: boolean; parent_pin_id?: string | null }) {
  return pin.is_owner === true && !pin.parent_pin_id;
}

function getPinImageUrl(pin: PinterestPin) {
  const media = pin.media;
  if (!media) return null;

  const imageSets = [
    media.images,
    ...(media.items?.map((item) => item.images) ?? []),
  ];

  for (const images of imageSets) {
    if (!images) continue;
    const url = images["1200x"]?.url
      ?? images["600x"]?.url
      ?? images["400x300"]?.url
      ?? Object.values(images)[0]?.url;
    if (url && new URL(url).hostname === "i.pinimg.com") return url;
  }

  if (media.cover_image_url && new URL(media.cover_image_url).hostname === "i.pinimg.com") {
    return media.cover_image_url;
  }
  return null;
}

async function getPinterestJson(url: URL, token: string) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: cacheSeconds },
  });

  if (!response.ok) {
    throw new Error(`Pinterest API returned ${response.status} for ${url.pathname}`);
  }
  return response.json() as Promise<unknown>;
}

async function getPinterestPage<T extends z.ZodType>(
  path: string,
  token: string,
  itemSchema: T,
  query: Record<string, string>,
  bookmark?: string,
) {
  const url = new URL(`${apiBaseUrl}${path}`);
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
  url.searchParams.set("page_size", pageSize);
  if (bookmark) url.searchParams.set("bookmark", bookmark);

  const response = await getPinterestJson(url, token);
  const parsed = PageSchema(itemSchema).safeParse(response);
  if (!parsed.success) {
    throw new Error(`Pinterest API returned an unexpected response for ${url.pathname}`);
  }
  return parsed.data;
}

async function getAllPinterestPages<T extends z.ZodType>(
  path: string,
  token: string,
  itemSchema: T,
  query: Record<string, string>,
) {
  const items: z.infer<T>[] = [];
  const seenBookmarks = new Set<string>();
  let bookmark: string | undefined;

  do {
    const page = await getPinterestPage(path, token, itemSchema, query, bookmark);
    items.push(...page.items);
    bookmark = page.bookmark || undefined;
    if (bookmark && seenBookmarks.has(bookmark)) {
      throw new Error(`Pinterest API returned a repeated pagination cursor for ${path}`);
    }
    if (bookmark) seenBookmarks.add(bookmark);
  } while (bookmark);

  return items;
}

export async function getPinterestCreatedPins(token: string): Promise<PinterestCreatedPin[]> {
  const accountResponse = await getPinterestJson(new URL(`${apiBaseUrl}/user_account`), token);
  const account = AccountSchema.parse(accountResponse);
  if (account.username.toLowerCase() !== pinterestUsername) {
    throw new Error(`Pinterest access token is not connected to @${pinterestUsername}`);
  }

  const boards = await getAllPinterestPages("/boards", token, BoardSchema, { privacy: "PUBLIC" });
  const ownedBoards = boards.filter((board) => board.owner?.id === account.id);
  const boardPins = await Promise.all(ownedBoards.map((board) =>
    getAllPinterestPages(`/boards/${encodeURIComponent(board.id)}/pins`, token, PinSchema, {}),
  ));

  const uniquePins = new Map<string, PinterestCreatedPin>();
  for (const pin of boardPins.flat().filter(isPinterestCreatedPin)) {
    const imageUrl = getPinImageUrl(pin);
    if (!imageUrl) continue;
    uniquePins.set(pin.id, {
      id: pin.id,
      title: pin.title?.trim() || pin.description?.trim() || "Original Pinterest pin",
      imageUrl,
      createdAt: pin.created_at || "",
    });
  }

  return [...uniquePins.values()]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 16);
}
