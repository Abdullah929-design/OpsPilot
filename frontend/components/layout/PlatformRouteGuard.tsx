"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePlatformAuth } from "@/hooks/usePlatformAuth";
import { Box, CircularProgress } from "@mui/material";

export default function PlatformRouteGuard({ children }: { children: ReactNode }) {
    const { user, isLoading, isAuthenticated } = usePlatformAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            const isSingleDomain =
                typeof window !== "undefined" &&
                (process.env.NEXT_PUBLIC_USE_PROXY === "true" ||
                    window.location.hostname.endsWith(".vercel.app"));
            router.push(isSingleDomain ? "/platform/login" : "/login");
        }
    }, [isLoading, isAuthenticated, router]);

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return <>{children}</>;
}
