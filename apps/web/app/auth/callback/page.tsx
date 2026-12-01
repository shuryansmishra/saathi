"use client";
// Google OAuth redirect target: /auth/callback?token=<jwt>
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthCallback() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      sessionStorage.setItem("saathi_token", token);
      router.replace("/");
    } else {
      router.replace("/privacy");
    }
  }, [params, router]);

  return <main className="p-8 font-display">login ho raha hai...</main>;
}
