import { NextResponse } from "next/server";

interface CmsItem {
  title: string; year: number; exam: string;
  document?: { url?: string; name?: string };
}

/**
 * Live catalog of every paper NTA currently publishes, read from its public CMS API.
 * Cached for a day. We link to the official PDF rather than rehosting it.
 * This is the honest way to give learners access to all officially available papers.
 */
export async function GET() {
  try {
    const res = await fetch(
      "https://www.nta.gov.in/cms/api/past-papers?locale=en&populate%5B0%5D=document&exam=neet&pagination%5Bpage%5D=1&pagination%5BpageSize%5D=100",
      { next: { revalidate: 86_400 } },
    );
    if (!res.ok) throw new Error(`NTA API ${res.status}`);
    const body = await res.json() as { data?: CmsItem[] };
    const papers = (body.data ?? []).filter((p) => p.exam === "NEET (UG)").map((p) => {
      const set = p.title.match(/SET\s*(\d+)/i)?.[1] ?? p.title.match(/English\s*(\d+)/)?.[1] ?? null;
      const language = p.title.match(/2025\s*-\s*([A-Za-z]+)/)?.[1] ?? "English";
      return {
        title: p.title,
        year: p.year,
        setCode: set,
        language,
        shift: p.title.includes("Shift 2") ? 2 : 1,
        url: p.document?.url ? `https://www.nta.gov.in${p.document.url}` : null,
      };
    });
    const years = [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a);
    return NextResponse.json({
      data: { papers, years, total: papers.length, source: "https://www.nta.gov.in/cms/api/past-papers?exam=neet" },
    });
  } catch (e) {
    return NextResponse.json({
      data: {
        papers: [], years: [], total: 0,
        source: "https://www.nta.gov.in/cms/api/past-papers?exam=neet",
        error: e instanceof Error ? e.message : "Catalog unavailable",
      },
    }, { status: 200 });
  }
}
