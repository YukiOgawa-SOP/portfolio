import { Client } from "@notionhq/client";
import { Work, WorkSummary, Credit, MediaEntry } from "@/types";
import fs from "fs";
import path from "path";

function localCoverImage(title: string): string | null {
  const safe = title.replace(/[\\/:*?"<>|]/g, "-");
  const worksDir = path.join(process.cwd(), "public", "works");
  for (const ext of [".png", ".jpg", ".jpeg"]) {
    if (fs.existsSync(path.join(worksDir, `${safe}${ext}`))) {
      return `/works/${safe}${ext}`;
    }
  }
  return null;
}

function parseCredits(raw: string): Credit[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.includes(":"))
    .map((line) => {
      const idx = line.indexOf(":");
      const rest = line.slice(idx + 1).trim();
      const pipeIdx = rest.indexOf(" | ");
      if (pipeIdx !== -1) {
        return {
          role: line.slice(0, idx).trim(),
          name: rest.slice(0, pipeIdx).trim(),
          url: rest.slice(pipeIdx + 3).trim(),
        };
      }
      return {
        role: line.slice(0, idx).trim(),
        name: rest,
      };
    });
}

// Lines are either a bare URL, or "曲名: URL" to caption the clip on /stage.
function parseMedia(raw: string): MediaEntry[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      if (/^https?:\/\//i.test(line)) return { label: null, url: line };
      const idx = line.indexOf(":");
      if (idx === -1) return { label: null, url: line };
      return { label: line.slice(0, idx).trim(), url: line.slice(idx + 1).trim() };
    });
}

const SAMPLE_WORKS: Work[] = [
  {
    id: "sample-1",
    title: "Abstract Motion Series",
    categories: ["3DCG"],
    description: "Generativeアルゴリズムを用いた抽象CGアートシリーズ。BlenderとHoudiniで制作。",
    coverImage: null,
    date: "2024-03-01",
    tags: ["Blender", "Houdini", "Generative"],
    url: null,
    credits: [
      { role: "CG制作", name: "yuuki" },
    ],
    media: [],
  },
  {
    id: "sample-2",
    title: "Live VJ Performance",
    categories: ["VJ", "3DCG"],
    description: "クラブイベントでのリアルタイムVJ演出。TouchDesignerとResolumeを使用。",
    coverImage: null,
    date: "2024-02-15",
    tags: ["Resolume", "TouchDesigner", "Live"],
    url: null,
    credits: [
      { role: "VJ映像", name: "yuuki" },
      { role: "アーティスト", name: "DJ Sample" },
      { role: "会場", name: "Club Example" },
    ],
    media: [],
  },
  {
    id: "sample-3",
    title: "Product Visualization",
    categories: ["Animation"],
    description: "製品PRのための3Dアニメーション制作。Cinema 4DとAfter Effectsで仕上げ。",
    coverImage: null,
    date: "2024-01-20",
    tags: ["Cinema 4D", "After Effects"],
    url: null,
    credits: [],
    media: [],
  },
  {
    id: "sample-4",
    title: "Event Recap Reel",
    categories: ["Video"],
    description: "大型イベントのダイジェスト映像。撮影から編集まで一貫制作。",
    coverImage: null,
    date: "2024-01-10",
    tags: ["Premiere Pro", "DaVinci Resolve"],
    url: null,
    credits: [],
    media: [],
  },
  {
    id: "sample-5",
    title: "Graphic Design Work",
    categories: ["Graphic"],
    description: "アーティスト向けビジュアルデザイン。",
    coverImage: null,
    date: "2023-12-01",
    tags: ["Photoshop", "Illustrator"],
    url: null,
    credits: [],
    media: [],
  },
  {
    id: "sample-6",
    title: "Geometric Sculpture",
    categories: ["3D Print"],
    description: "幾何学模様を用いた3Dプリント立体作品。Fusion 360でモデリング。",
    coverImage: null,
    date: "2023-11-15",
    tags: ["Fusion 360", "FDM", "Sculpture"],
    url: null,
    credits: [],
    media: [],
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPageToWork(page: any): Work {
  const props = page.properties;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawCredits = props.Credits?.rich_text?.map((t: any) => t.plain_text).join("") ?? "";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawMedia = props.Media?.rich_text?.map((t: any) => t.plain_text).join("") ?? "";
  return {
    id: page.id,
    title: props.Title?.title?.[0]?.plain_text ?? "",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    categories: props.Category?.multi_select?.map((s: any) => s.name) ?? [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    description: props.Description?.rich_text?.map((t: any) => t.plain_text).join("") ?? "",
    date: props.Date?.date?.start ?? "",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tags: props.Tags?.multi_select?.map((t: any) => t.name) ?? [],
    url: props["URL"]?.url ?? null,
    coverImage:
      props.Thumbnail?.url ??
      (page.cover?.type === "external"
        ? page.cover.external.url
        : page.cover?.type === "file"
        ? page.cover.file.url
        : null) ??
      localCoverImage(props.Title?.title?.[0]?.plain_text ?? ""),
    credits: parseCredits(rawCredits),
    media: parseMedia(rawMedia),
  };
}

// Lightweight listing: strips description/credits/media so the grid views
// don't ship every work's full detail payload to the client.
export async function getWorks(): Promise<WorkSummary[]> {
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return SAMPLE_WORKS;
  }

  const notion = new Client({ auth: process.env.NOTION_API_KEY });

  try {
    const response = await notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID,
      filter: { property: "公開する", checkbox: { equals: true } },
      sorts: [{ property: "Date", direction: "descending" }],
    });

    const works = response.results
      .map(mapPageToWork)
      .filter((w: Work) => w.title !== "")
      .map(({ id, title, categories, coverImage, date, tags }) => ({
        id,
        title,
        categories,
        coverImage,
        date,
        tags,
      }));

    return works.length > 0 ? works : SAMPLE_WORKS;
  } catch {
    return SAMPLE_WORKS;
  }
}

// Full detail for every VJ-tagged work, used by the /stage one-pager.
export async function getVJWorks(): Promise<Work[]> {
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return SAMPLE_WORKS.filter((w) => w.categories.includes("VJ"));
  }

  const notion = new Client({ auth: process.env.NOTION_API_KEY });

  try {
    const response = await notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID,
      filter: { property: "Category", multi_select: { contains: "VJ" } },
      sorts: [{ property: "Date", direction: "descending" }],
    });

    return response.results.map(mapPageToWork).filter((w: Work) => w.title !== "");
  } catch {
    return SAMPLE_WORKS.filter((w) => w.categories.includes("VJ"));
  }
}

// Full detail for a single work, fetched on demand by the /works/[id] page.
export async function getWork(id: string): Promise<Work | null> {
  if (!process.env.NOTION_API_KEY) {
    return SAMPLE_WORKS.find((w) => w.id === id) ?? null;
  }

  const notion = new Client({ auth: process.env.NOTION_API_KEY });

  try {
    const page = await notion.pages.retrieve({ page_id: id });
    const work = mapPageToWork(page);
    return work.title ? work : null;
  } catch {
    return null;
  }
}
