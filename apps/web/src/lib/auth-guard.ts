import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/auth";

export async function requireAdminSession(): Promise<Session> {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }
  return session;
}

export async function getAdminApiSession(): Promise<Session | null> {
  const session = await auth();
  if (!session?.user) {
    return null;
  }
  return session;
}
