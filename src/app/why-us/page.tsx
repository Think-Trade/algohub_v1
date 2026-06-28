"use client";

import Link from "next/link";
import { 
  ArrowRight, 
  Binary, 
  LineChart, 
  TestTube2, 
  ActivitySquare, 
  Wrench,
  ShieldCheck
} from "lucide-react";
import { motion, type Variants } from "framer-motion";

const steps = [
  {
    title: "1. Development",
    description: "Our trading algorithms are engineered from the ground up in native MQL5. We don't rely on basic moving average crossovers. We code strict entry triggers, dynamic stop-losses, and absolute risk parameters designed to protect equity.",
    icon: Binary,
    color: "bg-[#ff90e8]",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1200"
  },
  {
    title: "2. Data Collection",
    description: "A strategy is only as good as the data it's tested on. We gather years of high-quality, tick-level historical data across multiple brokers. We account for real-world spread widening, slippage, and swap fees.",
    icon: LineChart,
    color: "bg-[#23a094]",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200"
  },
  {
    title: "3. Historical Backtesting",
    description: "Every bot undergoes rigorous backtesting across different market cycles—bull runs, bear markets, and high-volatility news events. If the bot fails to survive historic stress tests, it goes back to the drawing board.",
    icon: TestTube2,
    color: "bg-[#ffc900]",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=1200"
  },
  {
    title: "4. Live Market Testing",
    description: "Past performance does not guarantee future results. That's why we forward-test our EAs on live, real-money accounts. We monitor execution speed, latency, and live broker conditions to ensure the bot performs exactly as it did in the lab.",
    icon: ActivitySquare,
    color: "bg-[#90a8ed]",
    image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=1200"
  },
  {
    title: "5. Refinement",
    description: "The market is constantly evolving, and so are we. We continuously monitor live performance to refine our algorithms. We adjust parameters to prevent overfitting, ensuring the bot maintains a genuine, long-term statistical edge.",
    icon: Wrench,
    color: "bg-[#ff90e8]",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200"
  },
];

// Animation variants
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function WhyUsPage() {
  return (
    <main className="bg-[#f7f0e6] text-[#0d0d0d] overflow-hidden">
      
      {/* Header Section */}
      <section className="border-b-4 border-black bg-[#ffc900] px-4 py-20 sm:px-6 lg:px-8 text-center relative overflow-hidden min-h-[60vh] flex flex-col justify-center">
        {/* Abstract shapes for neo-brutalism feel */}
        <motion.div 
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="absolute top-10 left-10 w-24 h-24 border-4 border-black bg-white rounded-full opacity-50 hidden md:block"
        />
        <motion.div 
          initial={{ scale: 0, rotate: 45 }}
          animate={{ scale: 1, rotate: 12 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="absolute bottom-10 right-10 w-32 h-32 border-4 border-black bg-[#ff90e8] opacity-50 hidden md:block"
        />
        
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="inline-flex items-center justify-center mb-8 border-4 border-black bg-white p-5 shadow-[8px_8px_0_#000]"
          >
            <ShieldCheck className="size-16 text-black" />
          </motion.div>
          <motion.h1 
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight mb-8"
          >
            Our Process
          </motion.h1>
          <motion.p 
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl font-bold border-x-4 border-y-4 border-black bg-white p-6 shadow-[8px_8px_0_#000] leading-relaxed"
          >
            We don't just build trading bots. We engineer resilient, data-driven automated systems designed to survive and adapt in live market conditions. Here is how we do it.
          </motion.p>
        </div>
      </section>

      {/* Full Screen Image Sections */}
      <div>
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isEven = index % 2 === 0;
          
          return (
            <section 
              key={index} 
              className={`border-b-4 border-black grid md:grid-cols-2 min-h-screen md:min-h-[80vh] items-stretch`}
            >
              {/* Image Side */}
              <div className={`relative border-b-4 md:border-b-0 border-black overflow-hidden ${isEven ? 'md:border-r-4 md:order-1' : 'md:border-l-4 md:order-2'}`}>
                <motion.div 
                  initial={{ scale: 1.1, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                  className="absolute inset-0 w-full h-full"
                >
                  {/* We use an img tag here with object-cover since it's an external placeholder */}
                  <img 
                    src={step.image} 
                    alt={step.title}
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  />
                  {/* Duotone Overlay matching the step color */}
                  <div className={`absolute inset-0 opacity-40 mix-blend-multiply ${step.color}`}></div>
                </motion.div>
              </div>

              {/* Content Side */}
              <div className={`flex flex-col justify-center p-8 sm:p-16 lg:p-24 ${step.color} ${isEven ? 'md:order-2' : 'md:order-1'}`}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  viewport={{ once: true, margin: "-100px" }}
                  className="border-4 border-black bg-white p-8 shadow-[12px_12px_0_#000]"
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 border-4 border-black bg-white shadow-[4px_4px_0_#000]">
                      <Icon className="size-10 text-black" />
                    </div>
                    <h2 className="text-4xl lg:text-5xl font-black uppercase tracking-tight">{step.title}</h2>
                  </div>
                  <p className="text-xl font-bold leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              </div>
            </section>
          );
        })}
      </div>

      {/* CTA Section */}
      <section className="bg-[#f7f0e6] px-4 py-24 text-center border-b-4 border-black">
        <div className="max-w-5xl mx-auto border-4 border-black bg-[#23a094] p-10 md:p-20 shadow-[16px_16px_0_#000]">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase mb-8"
          >
            Ready to automate your trading?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-white font-bold mb-10 max-w-3xl mx-auto"
          >
            Browse our collection of heavily backtested and forward-tested Expert Advisors.
          </motion.p>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }} 
            className="inline-block"
          >
            <Link
              href="/bots"
              className="inline-flex items-center gap-4 border-4 border-black bg-[#ffc900] px-10 py-6 text-2xl font-black shadow-[8px_8px_0_#000] transition hover:-translate-y-1 hover:shadow-[12px_12px_0_#000]"
            >
              Explore The Store
              <ArrowRight className="size-8" />
            </Link>
          </motion.div>
        </div>
      </section>

    </main>
  );
}
