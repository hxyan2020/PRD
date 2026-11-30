import { sanitizeHtml } from "@/lib/rich-text";

export function RichText({
  html,
  className = "",
  as: Tag = "div",
}: {
  html: string;
  className?: string;
  as?: "div" | "p" | "span";
}) {
  const safe = sanitizeHtml(html || "");
  return (
    <Tag
      className={`rich-text ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
