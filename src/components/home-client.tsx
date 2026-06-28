"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleDollarSign,
  Code2,
  ShieldAlert,
  Star,
  Download,
} from "lucide-react";

import type { Bot } from "@/lib/bots";

import {
  automationLine,
  checkoutHref,
  faqs,
  features,
  heroBullets,
  IconZap,
  includes,
  installSteps,
  legalCopy,
  primaryCta,
  product,
  productBadges,
  quickMetrics,
  riskNotes,
  secondaryCta,
  stats,
} from "@/lib/site";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export function HomeClient({ topBots }: { topBots: Bot[] }) {
  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">
      <section className="border-b-2 border-black overflow-hidden">
        <div className="mx-auto grid min-h-[calc(100vh-68px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            className="space-y-7"
          >
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-2">
              {productBadges.map((badge) => (
                <span
                  key={badge}
                  className="border-2 border-black bg-white px-3 py-1 text-xs font-black uppercase shadow-[3px_3px_0_#000]"
                >
                  {badge}
                </span>
              ))}
            </motion.div>
            <motion.div variants={fadeInUp} className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-black leading-[0.95] tracking-normal sm:text-6xl lg:text-7xl">
                Sell your MQL5 auto trading bot with paid, private delivery.
              </h1>
              <p className="max-w-2xl text-lg font-semibold leading-8 sm:text-xl">
                {automationLine}
              </p>
            </motion.div>
            <motion.div variants={fadeInUp} className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={checkoutHref}
                className="group inline-flex items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-6 py-4 text-base font-black text-white shadow-[6px_6px_0_#000] transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000] hover:bg-[#1f9185]"
              >
                {primaryCta}
                <CircleDollarSign
                  className="size-5 transition-transform group-hover:scale-110 group-hover:rotate-6 group-hover:animate-wiggle"
                  aria-hidden="true"
                />
              </Link>
              <a
                href="#setup"
                className="group inline-flex items-center justify-center gap-2 border-2 border-black bg-white px-6 py-4 text-base font-black shadow-[6px_6px_0_#000] transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000] hover:bg-gray-50"
              >
                {secondaryCta}
                <ChevronRight
                  className="size-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
            <motion.ul variants={fadeInUp} className="grid gap-3 text-sm font-bold sm:grid-cols-3">
              {heroBullets.map((bullet) => (
                <li key={bullet} className="flex items-center gap-2">
                  <Check className="size-5 shrink-0 text-[#23a094]" aria-hidden="true" />
                  {bullet}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            className="space-y-4"
          >
            <motion.div variants={fadeInUp}>
              <Image
                src="/hero.png"
                alt="Trading automation dashboard preview for an MQL5 expert advisor storefront"
                width={1400}
                height={900}
                priority
                className="w-full"
              />
            </motion.div>
            <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-3 pt-6">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border-2 border-black bg-[#ffc900] p-3 transition-transform hover:-translate-y-1 hover:shadow-[4px_4px_0_#000]"
                >
                  <div className="text-xs font-black uppercase">{stat.label}</div>
                  <div className="text-2xl font-black">{stat.value}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* TOP BOTS TABLE */}
      <section className="border-b-2 border-black bg-white py-16 overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto w-full max-w-[96%] px-4 sm:px-6 lg:px-8"
        >
          <motion.div variants={fadeInUp} className="mb-10 text-center">
            <h2 className="text-4xl font-black sm:text-5xl">Top 10 Most Downloaded Bots</h2>
            <p className="mt-4 text-lg font-bold text-black/60">The most popular trading automation tools in our community right now.</p>
          </motion.div>
          <motion.div variants={fadeInUp} className="overflow-x-auto border-2 border-black shadow-[8px_8px_0_#000]">
            <table className="w-full text-left text-sm font-bold">
              <thead className="bg-[#ffc900] border-b-2 border-black">
                <tr>
                  <th className="px-6 py-4 font-black uppercase">Rank</th>
                  <th className="px-6 py-4 font-black uppercase">Bot Name</th>
                  <th className="px-6 py-4 font-black uppercase">Downloads</th>
                  <th className="px-6 py-4 font-black uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black bg-white">
                {topBots.map((bot, i) => (
                  <tr key={bot.id} className="transition-colors hover:bg-[#f7f0e6]">
                    <td className="px-6 py-4 text-lg font-black">#{i + 1}</td>
                    <td className="px-6 py-4">
                      <Link href={`/bots/${bot.slug}`} className="text-lg hover:underline decoration-2">
                        {bot.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Download className="size-4 text-[#23a094]" />
                        <span className="text-base">{bot.downloads_count || 0}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/bots/${bot.slug}`}
                        className="inline-flex items-center gap-1 border-2 border-black bg-[#23a094] px-3 py-1.5 text-xs font-black text-white transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#000]"
                      >
                        View <ArrowRight className="size-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {topBots.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-black/40">No bots found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </motion.div>
        </motion.div>
      </section>

      <section id="features" className="border-b-2 border-black bg-[#23a094] py-16 overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <motion.div variants={fadeInUp} className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-sm font-black uppercase text-black">Storefront features</p>
              <h2 className="max-w-3xl text-4xl font-black leading-none sm:text-5xl text-black">
                Everything a bot seller needs before the file leaves storage.
              </h2>
            </div>         
          </motion.div>
          <motion.div variants={staggerContainer} className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.article
                  variants={fadeInUp}
                  key={feature.title}
                  className="group border-2 border-black bg-white p-5 shadow-[7px_7px_0_#000] transition-all hover:-translate-y-1 hover:shadow-[10px_10px_0_#000]"
                >
                  <div
                    className={`${feature.tone} mb-5 grid size-12 place-items-center border-2 border-black`}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="mb-3 text-xl font-black">{feature.title}</h3>
                  <p className="font-semibold leading-7">{feature.description}</p>
                </motion.article>
              );
            })}
          </motion.div>
        </motion.div>
      </section>

      <section id="setup" className="border-b-2 border-black bg-[#ff90e8] py-16 overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8"
        >
          <motion.div variants={fadeInUp}>
            <p className="mb-2 text-sm font-black uppercase">Buyer flow</p>
            <h2 className="text-4xl font-black leading-none sm:text-5xl">
              Paid order in. Private EA download out.
            </h2>
          </motion.div>
          <motion.div variants={staggerContainer} className="grid gap-4">
            {installSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  variants={fadeInUp}
                  key={step.title}
                  className="group grid gap-4 border-2 border-black bg-[#f7f0e6] p-5 shadow-[7px_7px_0_#000] transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0_#000] sm:grid-cols-[auto_1fr]"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center border-2 border-black bg-[#ffc900] text-xl font-black">
                      {index + 1}
                    </span>
                    <Icon className="size-7" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black">{step.title}</h3>
                    <p className="mt-1 font-semibold leading-7">{step.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </section>



      <section className="border-b-2 border-black bg-[#f7f0e6] py-16 overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
        >
          <motion.div variants={fadeInUp} className="border-2 border-black bg-[#ffc900] p-6 shadow-[9px_9px_0_#000]">
            <div className="mb-5 flex items-center gap-3">
              <ShieldAlert className="size-8" aria-hidden="true" />
              <h3 className="text-2xl font-black">Risk notice</h3>
            </div>
            <p className="mb-5 font-bold leading-7">{legalCopy}</p>
            <ul className="space-y-3">
              {riskNotes.map((note) => (
                <li key={note} className="flex gap-3 font-bold">
                  <Star className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </section>

      <section className="border-b-2 border-black bg-black py-14 text-white overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:px-8"
        >
          {quickMetrics.map((metric) => (
            <motion.div variants={fadeInUp} key={metric.label} className="border-2 border-white p-5">
              <div className="text-sm font-black uppercase text-[#ffc900]">{metric.label}</div>
              <div className="mt-2 text-4xl font-black">{metric.value}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section id="faq" className="bg-[#f7f0e6] py-16 overflow-hidden">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
        >
          <motion.div variants={fadeInUp} className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-black uppercase">FAQ</p>
              <h2 className="text-4xl font-black leading-none sm:text-5xl">Straight answers.</h2>
            </div>
            <Code2 className="hidden size-12 sm:block" aria-hidden="true" />
          </motion.div>
          <motion.div variants={staggerContainer} className="space-y-4">
            {faqs.map((faq) => (
              <motion.details
                variants={fadeInUp}
                key={faq.question}
                className="group border-2 border-black bg-white p-5 shadow-[6px_6px_0_#000]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-black">
                  {faq.question}
                  <span className="text-3xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-4 border-t-2 border-black pt-4 font-semibold leading-7">
                  {faq.answer}
                </p>
              </motion.details>
            ))}
          </motion.div>
        </motion.div>
      </section>


    </main>
  );
}
