import { NextResponse } from "next/server";
import { searchProducts, getProductCards } from "@/lib/products";

// Public catalogue data: the CDN may reuse a response for the same query.
const cacheHeaders = { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=240" };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";
  const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 8, 1), 24);

  try {
    if (query) {
      const products = await searchProducts(query, limit);
      return NextResponse.json({ products }, { headers: cacheHeaders });
    }

    const products = await getProductCards({
      where: category ? { category: { slug: category } } : undefined,
      take: limit,
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    });

    return NextResponse.json({ products }, { headers: cacheHeaders });
  } catch (error) {
    console.error("Product search failed", error);
    return NextResponse.json({ error: "Unable to search products." }, { status: 500 });
  }
}
