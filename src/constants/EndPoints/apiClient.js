"use client";
import axios from "axios";
import { toast } from "@/hooks/use-professional-toast";
import { publicRoutes } from "@/lib/auth/publicRoutes";
import useAuthStore from "@/store/authStore";


// 1️⃣ The shared instance
export const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL, // every call is relative to this
    withCredentials: true,                          // send cookies with requests
});


// 2️⃣ Request interceptor — runs before EVERY request
apiClient.interceptors.request.use((config) => {
    // a) set Content-Type (JSON, or multipart for file uploads)
    if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
    } else {
        config.headers["Content-Type"] = "application/json";
    }

    // b) find the auth token (localStorage → cookie fallback)

    if (typeof window !== "undefined") {
        let token =
            localStorage.getItem("keycloakToken") || localStorage.getItem("token");

        // Fallback to cookies if localStorage is empty
        if (!token || token === "null" || token === "undefined") {
            const cookies = document.cookie.split("; ");
            const keycloakCookie = cookies.find((c) => c.startsWith("keycloakToken="));
            const tokenCookie = cookies.find((c) => c.startsWith("token="));
            token = keycloakCookie?.split("=")[1] || tokenCookie?.split("=")[1];
        }

        // c) attach it:  config.headers.Authorization = `Bearer ${token}`

        if (token && token !== "null" && token !== "undefined") {
            config.headers.Authorization = `Bearer ${token.trim()}`;
        }
    }
    return config;
    // 1. Success function
},
    (error) => Promise.reject(error)
    // 2. Error function

);

// --- 4️⃣ Refresh queue state (prevents simultaneous refreshes) ---
let isLoggingOut = false;
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) prom.reject(error);
        else prom.resolve(token);
    });
    failedQueue = [];
};

// Wired to the real auth store (Step 13). Clears state + credentials + redirects.
function forceLogout() {
    if (isLoggingOut) return;
    isLoggingOut = true;
    console.error("Session invalid. Logging out.");
    toast.error("Session expired", "Please login again");
    setTimeout(() => {
        useAuthStore.getState().logout("/");
        isLoggingOut = false;
    }, 2000);
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const message =
            error.response?.data?.error ||
            error.response?.data?.message ||
            (status >= 500
                ? "Server error. Contact IT team and restart your web app"
                : "Something went wrong");
        const currentPath =
            typeof window !== "undefined" ? window.location.pathname : "";
        const normalizedPathname =
            currentPath === "/" ? "/" : currentPath.replace(/\/$/, "");
        const isPublicRoute = publicRoutes.includes(normalizedPathname);
        const shouldSkipToast = error.config?.skipToast || isPublicRoute;

        if (error.message === "Network Error" || !error.response) {
            if (!shouldSkipToast) toast.error("Server Error", message);
        } else if (status === 401) {
            // 401 and not already retried → try to refresh the token once
            if (!originalRequest._retry && !isPublicRoute) {
                if (isRefreshing) {
                    // A refresh is already happening — queue this request
                    return new Promise((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    })
                        .then((token) => {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            return apiClient(originalRequest);
                        })
                        .catch((err) => Promise.reject(err));
                }

                originalRequest._retry = true;
                isRefreshing = true;
                try {
                    const refreshUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3090/api"
                        }/accounts/auth/token/refresh`;
                    const response = await axios.post(refreshUrl, {}, { withCredentials: true });
                    const newAccessToken = response.data.token;

                    if (typeof window !== "undefined") {
                        localStorage.setItem("keycloakToken", newAccessToken);
                    }
                    processQueue(null, newAccessToken);
                    isRefreshing = false;

                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                    return apiClient(originalRequest); // retry the original request
                } catch (refreshError) {
                    processQueue(refreshError, null);
                    isRefreshing = false;
                    forceLogout(); // refresh failed → log out
                    return Promise.reject(refreshError);
                }
            } else if (!isPublicRoute) {
                forceLogout(); // already retried and still 401
            }
        } else if (status >= 400 && status !== 402) {
            const isServerError = status >= 500;
            const forceGlobalToast = error.config?.globalToast;
            if ((isServerError || forceGlobalToast) && !shouldSkipToast) {
                toast.error(isServerError ? "Server Error" : "Error", message);
            }
        }
        return Promise.reject(error);
    }

    // (error) => {
    //     const status = error.response?.status;

    //     if (status === 401) {
    //         // redirect user to login and clear any invalid session data
    //         clearSession(); // call your logout/session-clear function here
    //         window.location.href = "/login";
    //         return Promise.reject(error);
    //     }

    //     return Promise.reject(error);
    // }
);

export default apiClient;
// Response interceptor — the 401 refresh logic (the heart). Runs after every response comes back:

// Request succeeds → pass it through untouched.
// Request fails with 401 (token expired) → don't log out immediately. Instead:
// Call the refresh endpoint to get a new token,
// Save it, and retry the original request with the new token — theuser never notices.
// Only if the refresh itself fails → actually log out.
