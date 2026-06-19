"use client";

import { motion, useReducedMotion } from "framer-motion";

export function LoginBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#020617]">
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />
      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#020617_70%)]" />

      {/* Emerald glow blob */}
      <motion.div
        className="absolute -left-32 top-1/4 h-[420px] w-[420px] rounded-full bg-emerald-500/20 blur-[100px]"
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [1, 1.15, 1],
                opacity: [0.4, 0.65, 0.4],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 8, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* Cyan glow blob */}
      <motion.div
        className="absolute -right-24 bottom-1/4 h-[380px] w-[380px] rounded-full bg-cyan-400/15 blur-[100px]"
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [1.1, 1, 1.1],
                opacity: [0.35, 0.55, 0.35],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 10, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* Center accent */}
      <motion.div
        className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/10 blur-[80px]"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.2, 0.4, 0.2],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 6, repeat: Infinity, ease: "easeInOut" }
        }
      />
    </div>
  );
}
