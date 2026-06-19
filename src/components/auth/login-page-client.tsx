"use client";

import dynamic from "next/dynamic";

const AnimatedLoginPage = dynamic(
  () =>
    import("@/components/auth/animated-login-page").then(
      (mod) => mod.AnimatedLoginPage,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] p-4">
        <div
          className="h-[480px] w-full max-w-md animate-pulse rounded-3xl border border-white/10"
          style={{ background: "rgba(15, 23, 42, 0.72)" }}
        />
      </div>
    ),
  },
);

export function LoginPageClient({
  googleEnabled = false,
}: {
  googleEnabled?: boolean;
}) {
  return <AnimatedLoginPage googleEnabled={googleEnabled} />;
}
