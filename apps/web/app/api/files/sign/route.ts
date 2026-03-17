import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";
import { signUploadUrl, signDownloadUrl, storageConfig } from "@/lib/storage";

const bodySchema = z.object({
  ownerType: z.enum(["CLIENT", "INSTRUCTOR", "STAFF", "RECEIPT", "TENANT"]),
  ownerId: z.string().min(1),
  contentType: z.string().optional(),
  mode: z.enum(["upload", "download"]).default("upload"),
  path: z.string().optional(), // required for download
});

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, bodySchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const baseKey = `tenant-${session.tenantId}/${data.ownerType.toLowerCase()}/${data.ownerId}`;
    const key =
      data.mode === "upload"
        ? `${baseKey}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        : data.path;

    if (!key) return jsonError("Path required for download", 400);

    if (data.mode === "upload") {
      if (!data.contentType) return jsonError("contentType required for upload", 400);
      const { url } = await signUploadUrl({ key, contentType: data.contentType });
      await prisma.fileObject.create({
        data: {
          tenantId: session.tenantId,
          ownerType: data.ownerType,
          ownerId: data.ownerId,
          path: key,
          mime: data.contentType,
          size: 0,
        },
      });
      return NextResponse.json({ ok: true, bucket: storageConfig.bucket, path: key, uploadUrl: url });
    }

    const file = await prisma.fileObject.findFirst({
      where: { tenantId: session.tenantId, path: key },
    });
    if (!file) return jsonError("Not found", 404);

    const { url } = await signDownloadUrl({ key });
    return NextResponse.json({ ok: true, downloadUrl: url });
  });
}

