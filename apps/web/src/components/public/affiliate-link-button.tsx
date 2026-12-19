import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AffiliateLinkButtonProps {
  linkId: string;
  label?: string;
  postId?: string;
  className?: string;
}

export function AffiliateLinkButton({
  linkId,
  label = "Check Price",
  postId,
  className,
}: AffiliateLinkButtonProps) {
  const href = postId
    ? `/go/${linkId}?postId=${encodeURIComponent(postId)}`
    : `/go/${linkId}`;

  return (
    <Button asChild size="sm" className={className}>
      <a href={href} target="_blank" rel="sponsored nofollow noopener">
        {label}
        <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
      </a>
    </Button>
  );
}
