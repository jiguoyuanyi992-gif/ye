"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuoteOfDay } from "@/hooks/use-quote-of-day";

export function WelcomeQuote() {
  const quote = useQuoteOfDay();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const shown = sessionStorage.getItem("night-lamp-quote-shown");
    if (!shown && quote) {
      sessionStorage.setItem("night-lamp-quote-shown", "true");
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [quote]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
          className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto"
        >
          <div className="bg-white/80 backdrop-blur-xl border border-white/30 rounded-3xl px-5 py-4 shadow-lg text-center">
            <p className="text-sm text-[#4A5D4A] leading-relaxed">{quote}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
