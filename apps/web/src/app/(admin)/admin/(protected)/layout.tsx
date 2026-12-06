import type { Metadata } from "next";
import { signOut } from "@/auth";
import { requireAdminSession } from "@/lib/auth-guard";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Gearopsy Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdminSession();

  async function handleLogout(): Promise<void> {
    "use server";
    await requireAdminSession();
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <AdminShell
      userName={session.user?.name || "Admin"}
      userEmail={session.user?.email || ""}
      logoutAction={handleLogout}
    >
      {children}
    </AdminShell>
  );
}
