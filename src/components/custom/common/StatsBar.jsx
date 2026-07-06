// components/custom/common/StatsBar.jsx
"use client";

import React from "react";
import { motion } from "framer-motion";

// A small palette map so each stat tile can pick a named color.
const colorMap = {
  blue: { border: "border-blue-200 hover:border-blue-300", bg: "bg-blue-100", text: "text-blue-600" },
  amber: { border: "border-amber-200 hover:border-amber-300", bg: "bg-amber-100", text: "text-amber-600" },
  green: { border: "border-green-200 hover:border-green-300", bg: "bg-green-100", text: "text-green-600" },
  red: { border: "border-red-200 hover:border-red-300", bg: "bg-red-100", text: "text-red-600" },
  emerald: { border: "border-emerald-200 hover:border-emerald-300", bg: "bg-emerald-100", text: "text-emerald-600" },
  teal: { border: "border-teal-200 hover:border-teal-300", bg: "bg-teal-100", text: "text-teal-600" },
  cyan: { border: "border-cyan-200 hover:border-cyan-300", bg: "bg-cyan-100", text: "text-cyan-600" },
  gray: { border: "border-gray-200 hover:border-gray-300", bg: "bg-gray-100", text: "text-gray-600" },
};

export const StatsBar = ({ index, label, value, icon: Icon, color, hint }) => {
  const styles = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      key={index}
      variants={{
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1 },
      }}
      whileHover={{ y: -2, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative bg-white rounded-xl border p-3 cursor-pointer group transition-all duration-200 ${styles.border}`}
    >
      <div className="flex items-start justify-between">
        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${styles.bg}`}>
          {Icon && <Icon className={`h-4 w-4 ${styles.text}`} />}
        </div>
        <div className="text-right">
          <p className="text-xl font-black text-gray-900 leading-none">{value}</p>
        </div>
      </div>

      <div className="mt-2 flex flex-col">
        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest truncate leading-tight">
          {label}
        </p>
        {hint && (
          <p className={`text-[8px] font-bold uppercase tracking-tighter mt-0.5 ${styles.text} opacity-80 truncate`}>
            {hint}
          </p>
        )}
      </div>
    </motion.div>
  );
};
