import { logActivity } from "@/lib/activity";
import { deleteAttachment, getAttachmentWithData } from "@/lib/attachments-store";
import { requireOwner, privateJson } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const row = await getAttachmentWithData(auth.owner, id);
  if (!row) return privateJson({ error: "Attachment not found." }, 404);

  const disposition = new URL(request.url).searchParams.get("download") === "1" ? "attachment" : "inline";
  const safeName = row.filename.replace(/"/g, "");
  return new Response(Buffer.from(row.data), {
    status: 200,
    headers: {
      "content-type": row.mime_type,
      "content-length": String(row.byte_size),
      "content-disposition": `${disposition}; filename="${safeName}"`,
      "cache-control": "private, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireOwner(_request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const result = await deleteAttachment(auth.owner, id);
  if (!result.ok) return privateJson({ error: result.error }, result.status);
  await logActivity(auth.owner, "attachment.delete", "Removed an attachment.", { attachmentId: id });
  return privateJson({ ok: true });
}
