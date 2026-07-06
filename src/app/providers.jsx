"use client";

import QueryClientProvider from "@/context/QueryClientProvider";
import { ProfessionalToaster } from "@/components/ui/professional-toaster";
import AuthInitializer from "@/lib/auth/AuthInitializer";

export default function Providers({ children }) {
    return (
        <QueryClientProvider>
            <AuthInitializer>{children}</AuthInitializer>
            <ProfessionalToaster />
        </QueryClientProvider>
    );
}
