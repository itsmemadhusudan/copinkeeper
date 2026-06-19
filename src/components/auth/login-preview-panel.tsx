"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Percent,
  Wallet,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const previewCards = [
  {
    label: "Current Balance",
    value: formatCurrency(12845000, "NPR"),
    icon: Wallet,
    accent: "from-emerald-500/20 to-emerald-600/5",
    iconColor: "text-emerald-400",
    delay: 0,
  },
  {
    label: "Income This Month",
    value: formatCurrency(7500000, "NPR"),
    icon: ArrowUpRight,
    accent: "from-cyan-500/20 to-cyan-600/5",
    iconColor: "text-cyan-400",
    delay: 0.1,
  },
  {
    label: "Expenses",
    value: formatCurrency(3285000, "NPR"),
    icon: ArrowDownLeft,
    accent: "from-red-500/15 to-red-600/5",
    iconColor: "text-red-400",
    delay: 0.2,
  },
  {
    label: "Savings Rate",
    value: "38%",
    icon: Percent,
    accent: "from-violet-500/20 to-violet-600/5",
    iconColor: "text-violet-400",
    delay: 0.3,
  },
];

export function LoginPreviewPanel() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative hidden flex-col justify-center lg:flex"
    >
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-500/30">
            <Wallet className="h-5 w-5 text-emerald-400" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-50">
            CoinKeeper
          </span>
        </div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-50 xl:text-4xl">
          Welcome back to your money dashboard
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-slate-400">
          Track your income, expenses, and monthly balance with clarity.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {previewCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + card.delay }}
              className="relative"
            >
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -8, 0] }
                }
                transition={
                  reduceMotion
                    ? undefined
                    : {
                        duration: 4 + index,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.5,
                      }
                }
                className={`rounded-2xl border border-white/10 bg-gradient-to-br ${card.accent} p-4 backdrop-blur-md`}
                style={{
                  boxShadow: "0 8px 32px rgba(16, 185, 129, 0.08)",
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">
                    {card.label}
                  </span>
                  <Icon className={`h-4 w-4 ${card.iconColor}`} />
                </div>
                <p className="text-lg font-bold text-slate-50">{card.value}</p>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Decorative floating transaction rows */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={
          reduceMotion
            ? undefined
            : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }
        }
        className="mt-6 rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Recent activity
        </p>
        <div className="space-y-2">
          {[
            { desc: "Salary deposit", amount: "+ Rs 45,000", positive: true },
            { desc: "Grocery shopping", amount: "- Rs 3,200", positive: false },
            { desc: "Freelance payment", amount: "+ Rs 12,500", positive: true },
          ].map((tx) => (
            <div
              key={tx.desc}
              className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2"
            >
              <span className="text-sm text-slate-300">{tx.desc}</span>
              <span
                className={`text-sm font-medium ${tx.positive ? "text-emerald-400" : "text-red-400"}`}
              >
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
