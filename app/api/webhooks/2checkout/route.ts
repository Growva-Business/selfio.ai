import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ status: "placeholder", route: "webhooks/2checkout" });
}
