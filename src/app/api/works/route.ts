import { getWorks } from "@/lib/notion";
import { NextResponse } from "next/server";

export const revalidate = 60;

export async function GET() {
  const works = await getWorks();
  return NextResponse.json(works);
}
