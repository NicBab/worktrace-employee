import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

// Resolves a stored signature reference (private file URI or public URL) for display.
export default function SignatureImage({ fileUri, alt = "Signature", className }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let active = true;
    if (!fileUri) {
      setUrl(null);
      return undefined;
    }
    if (/^https?:\/\//i.test(fileUri) || fileUri.startsWith("data:")) {
      setUrl(fileUri);
      return undefined;
    }
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
      .then((res) => active && setUrl(res?.signed_url || null))
      .catch(() => active && setUrl(null));
    return () => {
      active = false;
    };
  }, [fileUri]);

  if (!url) return null;
  return (
    <Image
      src={url}
      alt={alt}
      fittingType="fit"
      className={cn("h-16 w-44 rounded-md border border-border bg-background", className)}
    />
  );
}