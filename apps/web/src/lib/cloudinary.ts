export interface CloudinaryUrlOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "limit" | "thumb";
}

export function cloudinaryUrl(
  publicId: string,
  options: CloudinaryUrlOptions = {}
): string {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "";
  if (!cloudName || !publicId) {
    return publicId;
  }

  const transforms: string[] = ["f_auto", "q_auto"];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);

  const cleanId = publicId.replace(/^\/+/, "");
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(",")}/${cleanId}`;
}
