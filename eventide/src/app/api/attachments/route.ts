import { logActivity } from "@/lib/activity";
import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_PER_PARENT,
} from "@/lib/attachments";
import {
  createAttachment,
  listAttachmentsForJournal,
  listAttachmentsForTask,
} from "@/lib/attachments-store";
import { requireOwner, privateJson } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const journalEntryId = url.searchParams.get("journalEntryId");
  const taskId = url.searchParams.get("taskId");

  if (journalEntryId) {
    const attachments = await listAttachmentsForJournal(auth.owner, journalEntryId);
    return privateJson({
      attachments,
      limits: { maxBytes: ATTACHMENT_MAX_BYTES, maxPerParent: ATTACHMENT_MAX_PER_PARENT },
    });
  }
  if (taskId) {
    const attachments = await listAttachmentsForTask(auth.owner, taskId);
    return privateJson({
      attachments,
      limits: { maxBytes: ATTACHMENT_MAX_BYTES, maxPerParent: ATTACHMENT_MAX_PER_PARENT },
    });
  }
  return privateJson({ error: "Pass journalEntryId or taskId." }, 400);
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return privateJson({ error: "Expected multipart form data." }, 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return privateJson({ error: "Missing file." }, 400);
  }

  const journalEntryId = String(form.get("journalEntryId") || "") || null;
  const taskId = String(form.get("taskId") || "") || null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = await createAttachment({
    owner: auth.owner,
    journalEntryId,
    taskId,
    filename: file.name || "file",
    mimeType: file.type || "application/octet-stream",
    bytes,
  });

  if (!result.ok) {
    return privateJson({ error: result.error }, result.status);
  }

  await logActivity(auth.owner, "attachment.create", `Attached ${result.attachment.filename}`, {
    attachmentId: result.attachment.id,
    journalEntryId: result.attachment.journal_entry_id,
    taskId: result.attachment.task_id,
    mimeType: result.attachment.mime_type,
    byteSize: result.attachment.byte_size,
  });

  return privateJson({ attachment: result.attachment }, 201);
}
