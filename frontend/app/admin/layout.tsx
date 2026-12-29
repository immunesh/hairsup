"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import Sidebar from "@/components/admin/Sidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { loginUrl } from "@/lib/session";
import Toast from "@/components/ui/Toast";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setCheckingAuth(false);
      return;
    }

    const token = localStorage.getItem("accessToken");

    const role = localStorage.getItem("role");

    if (!token) {
      router.replace(loginUrl(pathname));
      return;
    }

    if (role !== "ADMIN") {
      router.replace("/");
      return;
    }

    setCheckingAuth(false);
  }, [pathname, router]);

  if (checkingAuth) {
    return (
      <div
        className="
        h-screen
        flex
        items-center
        justify-center

        bg-admin-base
        text-white
        "
      >
        Loading…
      </div>
    );
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div
      className="
    min-h-screen
    flex

    
    
    
    
     bg-admin-base"
    >
      <Sidebar />

      <div
        className="
      flex-1
      flex
      flex-col
      min-w-0
      "
      >
        <AdminHeader />

        <Toast />

        <main
          className="
        flex-1
        overflow-y-auto
        overflow-x-hidden
        "
        >
          {children}
        </main>
      </div>
    </div>
  );
}
