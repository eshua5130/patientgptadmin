"use client";
import { useState } from "react";

// AdminPages/Login/LoginForm.jsx
// The email + password login form. Flow:
//   type -> validate (zod) -> call API (React Query) -> save token + setAuth -> redirect

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "@/validations/loginSchema";
import { useUserLogin } from "@/querys/useAuthQuery";
import useAuthStore from "@/store/authStore";
import { toast } from "@/hooks/use-professional-toast";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth); // to store the user after login
  const { mutate: login, isPending } = useUserLogin(); // the login API call

  // React Hook Form: register() wires an input; handleSubmit() runs validation first.
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema), // <- validate against our zod rules
    defaultValues: { email: "", password: "" },
  });

  // Only runs if the form passed validation.
  const onSubmit = (values) => {
    login(values, {
      onSuccess: (data) => {
        console.log("data in onsuccess code", data)
        // ⚠️ Adjust these field names to match YOUR backend's real response shape.
        const token = data?.token || data?.accessToken;
        const profile = data?.user || data?.profile || null;

        if (token) localStorage.setItem("token", token); // apiClient reads this on every request
        setAuth({ profile, role: profile?.role }); // fill the global auth store
        toast.success("Welcome back!", "You are now logged in.");
        router.replace("/dashboard"); // replace = can't "back" into login
      },
      onError: (err) => {
        toast.error(
          "Login failed",
          err?.response?.data?.message || "Check your email and password."
        );
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* EMAIL */}
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-base">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="email"
            type="email"
            placeholder="admin@hospital.com"
            className="pl-9 h-12 text-base"
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      {/* PASSWORD */}
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-base">Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            className="pl-9 pr-10 h-12 text-base"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending} className="w-full h-12 text-lg font-semibold">
        {isPending ? "Logging in..." : "Log in"}
      </Button>
    </form>
  );
}
