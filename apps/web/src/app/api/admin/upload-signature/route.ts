import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAdminApiSession } from "@/lib/auth-guard";

const UPLOAD_FOLDER = "gearopsy/posts";

export async function POST(): Promise<NextResponse> {
  const session = await getAdminApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary is not configured on the server." },
      { status: 500 }
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder: UPLOAD_FOLDER,
    },
    apiSecret
  );

  return NextResponse.json({
    signature,
    timestamp,
    apiKey,
    cloudName,
    folder: UPLOAD_FOLDER,
  });
}
