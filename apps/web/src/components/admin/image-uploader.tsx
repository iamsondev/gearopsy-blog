"use client";

import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export interface UploadedImageResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
}

interface SignatureResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

interface ImageUploaderProps {
  value?: string | null;
  alt?: string;
  onUploadComplete: (result: UploadedImageResult) => void;
  onRemove?: () => void;
  className?: string;
}

export function ImageUploader({
  value,
  alt = "Uploaded preview",
  onUploadComplete,
  onRemove,
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  function validateFile(file: File): boolean {
    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Unsupported file type. Use JPG, PNG, WebP, or AVIF.");
      return false;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("File is too large. Maximum size is 5MB.");
      return false;
    }
    return true;
  }

  async function uploadFile(file: File): Promise<void> {
    if (!validateFile(file)) return;

    setIsUploading(true);
    setProgress(0);

    try {
      const sigRes = await fetch("/api/admin/upload-signature", {
        method: "POST",
      });

      if (!sigRes.ok) {
        const errBody = (await sigRes.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errBody.error || "Failed to get upload signature.");
      }

      const sig = (await sigRes.json()) as SignatureResponse;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sig.apiKey);
      formData.append("timestamp", String(sig.timestamp));
      formData.append("signature", sig.signature);
      formData.append("folder", sig.folder);

      const uploaded = await new Promise<UploadedImageResult>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open(
            "POST",
            `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`
          );

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              setProgress(Math.round((event.loaded / event.total) * 100));
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              const data = JSON.parse(xhr.responseText) as UploadedImageResult;
              resolve({
                secure_url: data.secure_url,
                public_id: data.public_id,
                width: data.width,
                height: data.height,
              });
            } else {
              reject(new Error("Cloudinary upload failed."));
            }
          };

          xhr.onerror = () => reject(new Error("Network error during upload."));
          xhr.send(formData);
        }
      );

      onUploadComplete(uploaded);
      toast.success("Image uploaded.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Image upload failed.";
      toast.error(message);
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const file = e.target.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>): void {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={handleFileChange}
      />

      {value ? (
        <div className="relative overflow-hidden rounded-lg border bg-muted/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={alt}
            className="max-h-64 w-full object-cover"
          />
          <div className="flex items-center justify-end gap-2 border-t bg-background p-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Replace
            </Button>
            {onRemove && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isUploading}
                onClick={onRemove}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Remove
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          )}
        >
          {isUploading ? (
            <div className="w-full max-w-xs space-y-2">
              <UploadCloud className="mx-auto h-8 w-8 animate-pulse text-primary" />
              <p className="text-sm font-medium">Uploading... {progress}%</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <ImagePlus className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">
                Drag and drop an image, or click to browse
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, WebP, or AVIF up to 5MB
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
