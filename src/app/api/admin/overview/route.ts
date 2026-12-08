import { NextResponse } from "next/server";

export async function GET() {
  const supabaseUrlConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKeyConfigured = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return NextResponse.json({
    ok: true,
    platform: "President Golf Members Club",
    environment: process.env.NODE_ENV ?? "development",
    storageMode: supabaseUrlConfigured && serviceKeyConfigured ? "supabase-cloud" : "local-hybrid",
    databaseConfigured: supabaseUrlConfigured && serviceKeyConfigured,
    courseHoles: 18,
    serverTime: new Date().toISOString(),
  });
}
