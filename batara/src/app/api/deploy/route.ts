import { NextResponse } from "next/server";
import { config } from "@/lib/config";

export async function POST() {
  try {
    const hookUrl = config.vercel.deployHook;

    if (!hookUrl) {
      return NextResponse.json(
        { error: "Vercel deploy hook not configured. Set VERCEL_DEPLOY_HOOK in .env.local" },
        { status: 400 }
      );
    }

    const response = await fetch(hookUrl, { method: "POST" });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Deploy hook failed: ${response.statusText}` },
        { status: 502 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      message: "Deployment triggered successfully",
      deployment: data,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Deploy failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
