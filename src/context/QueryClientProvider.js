"use client";


// This creates the React Query "brain" (the QueryClient) that stores all your cached server data, and shares it with the whole app via context. 
import { useState } from "react";
import {
    QueryClient,
    QueryClientProvider as ReactQueryClientProvider,
} from "@tanstack/react-query";

export default function QueryClientProvider({ children }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        refetchOnWindowFocus: false, // don't refetch just because you clicked back onto the tab
                        retry: false,                // don't auto-retry a failed request
                    },
                },
            })
    );

    return (
        <ReactQueryClientProvider client={queryClient}>
            {children}
        </ReactQueryClientProvider>
    );
}
