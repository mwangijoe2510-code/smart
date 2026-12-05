"use client";
import { ExternalLink, MapPinned, Star } from "lucide-react";
import { useSettings } from "@/hooks/use-repo";
import { safeUrl } from "@/lib/validation";
import { cx } from "@/lib/utils";

/** "Find us on Google" and "Leave a Google review". Shown only once the shop adds its links in Admin → Settings. */
export function GoogleLinks({ className, only }: { className?: string; only?: "profile" | "review" }) {
  const { settings: s } = useSettings();
  const profile = safeUrl(s.googleProfile), review = safeUrl(s.googleReview);
  const showP = profile && only !== "review", showR = review && only !== "profile";
  if (!showP && !showR) return null;
  return (
    <div className={cx("flex flex-wrap gap-3", className)}>
      {showR && <a href={review} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Star className="size-4" />Leave a Google review<ExternalLink className="size-3.5" /></a>}
      {showP && <a href={profile} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><MapPinned className="size-4" />Find us on Google</a>}
    </div>
  );
}
