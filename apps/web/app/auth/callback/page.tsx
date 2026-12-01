"use client";
// Google OAuth redirect target: /auth/callback?token=<jwt>
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function CallbackHandler() {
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

export default function AuthCallback() {
  return (
    <Suspense fallback={<main className="p-8 font-display">loading...</main>}>
      <CallbackHandler />
    </Suspense>
  );
}
