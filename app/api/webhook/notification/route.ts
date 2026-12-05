import { NextResponse } from "next/server";
import { z } from "zod";
import { detectSource, parseNotification } from "@/lib/parsers";

const NotificationSchema = z.object({
  app: z.string().min(1),
  title: z.string().default(""),
  text: z.string().default(""),
  postedAt: z.string().optional(),
});

const isAuthorized = (request: Request): boolean => {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
};

export const POST = async (request: Request) => {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const input = NotificationSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const { app, title, text } = input.data;
  const source = detectSource(app);
  if (!source) {
    return NextResponse.json({ status: "ignored", reason: "unknown app" });
  }

  const transaction = parseNotification(source, { title, text });

  // TODO: save raw notification + parsed transaction to Supabase.
  return NextResponse.json({
    status: transaction ? "parsed" : "unparsed",
    transaction,
  });
};
