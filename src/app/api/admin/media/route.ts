import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import {
  createMediaAsset,
  deleteMediaAsset,
  listMediaAssets,
  recordAuditLog,
  updateMediaAsset,
} from "@/lib/db";
import { getSupabaseServiceClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getClientIp, sanitizeText, validateUploadFile } from "@/lib/security";

export async function GET(request: Request) {
  const admin = await requireAdminUser("media");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const assets = await listMediaAssets(searchParams.get("folder") || undefined);
  return NextResponse.json({ assets });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("media");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a file to upload." }, { status: 400 });
    }

    const validation = validateUploadFile(file.type, file.size, file.name);
    if (!validation.ok || !validation.safeExt) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const folder = sanitizeText(formData.get("folder") || "general", 40).replace(/[^a-z0-9-_]/gi, "") || "general";
    const altText = sanitizeText(formData.get("alt_text") || file.name, 200);
    const caption = sanitizeText(formData.get("caption") || "", 300);
    const replaceId = sanitizeText(formData.get("replace_id") || "", 80);

    const bytes = Buffer.from(await file.arrayBuffer());
    let publicUrl = "";

    if (isSupabaseConfigured()) {
      const sb = getSupabaseServiceClient()!;
      const storagePath = `${folder}/${validation.safeExt}`;
      const { error } = await sb.storage.from("luxevacare-media").upload(storagePath, bytes, {
        contentType: file.type,
        upsert: true,
      });
      if (error) {
        return NextResponse.json({ error: `Storage upload failed: ${error.message}` }, { status: 500 });
      }
      const { data: pub } = sb.storage.from("luxevacare-media").getPublicUrl(storagePath);
      publicUrl = pub.publicUrl;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, validation.safeExt);
      await fs.writeFile(filePath, bytes);
      publicUrl = `/uploads/${folder}/${validation.safeExt}`;
    }

    if (replaceId) {
      await updateMediaAsset(replaceId, {
        url: publicUrl,
        file_name: validation.safeExt,
        alt_text: altText,
        caption,
        folder,
      });
      await recordAuditLog({
        actor_id: admin.id,
        actor_email: admin.email,
        action: "REPLACE_MEDIA",
        resource_type: "media",
        resource_id: replaceId,
        details: { url: publicUrl },
        ip_address: getClientIp(request),
      });
      return NextResponse.json({ ok: true, url: publicUrl });
    }

    const asset = await createMediaAsset({
      file_name: validation.safeExt,
      url: publicUrl,
      mime_type: file.type,
      file_size: file.size,
      folder,
      alt_text: altText,
      caption,
      uploaded_by: admin.email,
    });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "UPLOAD_MEDIA",
      resource_type: "media",
      resource_id: asset.id,
      details: { file_name: asset.file_name, folder },
      ip_address: getClientIp(request),
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("[Media Upload] Error:", err);
    return NextResponse.json({ error: "Failed to upload media asset." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdminUser("media");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "Missing asset id" }, { status: 400 });

  await updateMediaAsset(String(body.id), {
    alt_text: body.alt_text !== undefined ? sanitizeText(body.alt_text, 200) : undefined,
    caption: body.caption !== undefined ? sanitizeText(body.caption, 300) : undefined,
    folder: body.folder !== undefined ? sanitizeText(body.folder, 40) : undefined,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await requireAdminUser("media");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing asset id" }, { status: 400 });

  await deleteMediaAsset(id);
  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "DELETE_MEDIA",
    resource_type: "media",
    resource_id: id,
    ip_address: getClientIp(request),
  });
  return NextResponse.json({ ok: true });
}
