import { motion } from "framer-motion";

export default function PageShell({ title, subtitle, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-6xl px-4 pb-10 pt-4 md:px-8"
    >
      <header className="hero-ribbon relative mb-7 overflow-hidden rounded-3xl p-7 text-white shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-xl" />
        <div className="absolute bottom-0 right-20 h-24 w-24 rounded-full bg-cyan-200/20 blur-lg" />
        <h1 className="accent-title text-3xl font-extrabold md:text-4xl">{title}</h1>
        <p className="mt-3 text-base text-emerald-100 md:max-w-3xl">{subtitle}</p>
      </header>
      {children}
    </motion.div>
  );
}
