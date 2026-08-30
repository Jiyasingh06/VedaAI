"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/lib/context/user-context";

const PUBLIC_PATHS = ["/sign-in"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!isAuthenticated && !isPublic) {
      router.replace("/sign-in");
      return;
    }
    if (isAuthenticated && pathname === "/sign-in") {
      router.replace("/home");
    }
  }, [isAuthenticated, isPublic, pathname, router]);

  if (!isAuthenticated && !isPublic) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-sm text-muted-foreground">
        Redirecting...
      </div>
    );
  }

  return <>{children}</>;
}
