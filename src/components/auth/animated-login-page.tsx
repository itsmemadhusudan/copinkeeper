"use client";

import { motion } from "framer-motion";
import { LoginBackground } from "@/components/auth/login-background";
import { LoginForm } from "@/components/auth/login-form";
import { LoginPreviewPanel } from "@/components/auth/login-preview-panel";
import { Wallet } from "lucide-react";

export function AnimatedLoginPage({
  googleEnabled = false,
}: {
  googleEnabled?: boolean;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020617] text-slate-50">
      <LoginBackground />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-10"
      >
        <div className="grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <LoginPreviewPanel />

          {/* Mobile brand header */}
          <div className="mb-2 flex flex-col items-center text-center lg:hidden">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-500/30">
              <Wallet className="h-6 w-6 text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold text-slate-50">CoinKeeper</h1>
            <p className="mt-1 text-sm text-slate-400">
              Your personal finance dashboard
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="flex justify-center lg:justify-end"
          >
            <LoginForm googleEnabled={googleEnabled} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
