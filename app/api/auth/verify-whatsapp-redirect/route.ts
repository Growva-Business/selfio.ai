import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "placeholder", route: "auth/verify-whatsapp-redirect" });
}

export async function POST() {
  return NextResponse.json({ status: "placeholder", route: "auth/verify-whatsapp-redirect" });
}
