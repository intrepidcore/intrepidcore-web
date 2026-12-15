"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  tag: string;
  image: string;
  description: string;
  features: string[];
  href: string;
}

interface StickyRevealProps {
  products: Product[];
}

const accentMap: Record<string, { text: string; border: string; bar: string }> = {
  lcpi: { text: "text-cyan", border: "border-cyan/40", bar: "bg-cyan" },
  atlas: { text: "text-atlas", border: "border-atlas/40", bar: "bg-atlas" },
  ignis: { text: "text-ignis", border: "border-ignis/40", bar: "bg-ignis" },
};

const defaultAccent = {
  text: "text-white",
  border: "border-white/20",
  bar: "bg-white",
};

function StackedProductCard({
  product,
  index,
  total,
  active,
  progress,
}: {
  product: Product;
  index: number;
  total: number;
  active: boolean;
  progress: MotionValue<number>;
}) {
  const colors = accentMap[product.id] ?? defaultAccent;
  const x = useTransform(progress, (value) => {
    const distance = value - index;
    if (distance < 0) return `${Math.min(4, -distance * 2)}%`;
    if (distance <= 0.5) return `${distance * 30}%`;
    if (distance <= 1) return `${15 - (distance - 0.5) * 21}%`;
    return "4%";
  });
  const y = useTransform(progress, (value) => {
    const distance = value - index;
    if (distance < 0) return Math.max(-28, distance * 14);
    if (distance <= 0.5) return distance * 80;
    if (distance <= 1) return 40 + (distance - 0.5) * 64;
    return Math.min(96, 72 + (distance - 1) * 12);
  });
  const scale = useTransform(progress, (value) =>
    Math.max(0.92, 1 - Math.abs(value - index) * 0.035)
  );
  const rotate = useTransform(progress, (value) => {
    const distance = value - index;
    if (distance < 0) return Math.min(1.2, -distance * 0.4);
    if (distance <= 0.5) return distance * 4;
    if (distance <= 1) return 2 - (distance - 0.5) * 2.4;
    return Math.max(0.4, 0.8 - (distance - 1) * 0.1);
  });
  const opacity = useTransform(progress, (value) =>
    Math.max(0.58, 1 - Math.abs(value - index) * 0.12)
  );
  const zIndex = useTransform(
    progress,
    (value) => 100 - Math.round(Math.abs(value - index) * 10)
  );

  return (
    <motion.article
      aria-hidden={!active}
      className={cn(
        "absolute inset-x-1 top-4 bottom-10 overflow-hidden border bg-[#090909] shadow-[0_30px_70px_rgba(0,0,0,0.55)] md:inset-x-5 md:top-6 md:bottom-14",
        colors.border
      )}
      style={{ x, y, scale, rotate, opacity, zIndex, transformOrigin: "center center" }}
    >
      <Image
        src={product.image}
        alt={active ? `${product.name} — aperçu de la plateforme` : ""}
        fill
        sizes="(max-width: 768px) 100vw, 55vw"
        className="object-contain p-2 sm:p-4 md:p-6"
        priority={index === 0}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />
      <div className="absolute inset-x-4 top-4 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-white/55 uppercase md:inset-x-6 md:top-5 md:text-[10px]">
        <span>IntrepidCore — {product.name}</span>
        <span>0{index + 1} — 0{total}</span>
      </div>
      <div className="absolute inset-x-4 bottom-4 font-mono text-[9px] tracking-[0.18em] text-white/50 uppercase md:inset-x-6 md:bottom-5 md:text-[10px]">
        <div className="mb-2 flex justify-between">
          <span>System status</span>
          <span className={colors.text}>Active</span>
        </div>
        <div className="h-px bg-white/15">
          <div className={cn("h-full w-full", colors.bar)} />
        </div>
      </div>
    </motion.article>
  );
}

export function StickyReveal({ products }: StickyRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const lastIndex = Math.max(products.length - 1, 0);
  const progress = useTransform(scrollYProgress, [0, 1], [0, lastIndex]);

  useMotionValueEvent(progress, "change", (value) => {
    const next = Math.min(lastIndex, Math.floor(value + 0.5));
    setActive((current) => (current === next ? current : next));
  });

  const product = products[active];
  if (!product) return null;

  const colors = accentMap[product.id] ?? defaultAccent;

  return (
    <section
      ref={containerRef}
      aria-label="Plateformes IntrepidCore"
      className="relative bg-black text-white"
      style={{ height: `${products.length * 100}svh` }}
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] bg-black md:top-20 md:h-[calc(100svh-5rem)]">
        <div className="mx-auto grid h-full max-w-[1280px] grid-rows-[0.95fr_1.05fr] gap-3 px-6 py-4 sm:px-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-1 md:gap-10 md:px-12 md:py-8 lg:gap-16">
          <div className="flex min-h-0 flex-col justify-center border-b border-white/10 pb-3 md:border-b-0 md:pb-0 md:pr-4">
            <p className="mb-3 font-mono text-[9px] tracking-[0.3em] text-white/35 uppercase md:mb-5 md:text-[10px]">
              Fonctionnalités — IntrepidCore
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <p className={cn("mb-2 font-mono text-[10px] tracking-[0.25em] uppercase md:mb-3 md:text-[11px]", colors.text)}>
                  {product.tag}
                </p>
                <h2 className="mb-3 text-[49px] font-medium leading-[0.9] tracking-tighter text-white sm:text-[61px] md:mb-5 md:text-[73px] lg:text-[97px]">
                  {product.name}
                </h2>
                <p className="max-w-xl text-[13px] leading-relaxed text-white/60 sm:text-[15px] md:text-[17px]">
                  {product.description}
                </p>

                <div className="mt-4 md:mt-6">
                  <p className="mb-2 font-mono text-[9px] tracking-[0.22em] text-white/35 uppercase md:mb-3 md:text-[10px]">
                    Points clés
                  </p>
                  <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                    {product.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-[11px] leading-snug text-white/70 md:text-[13px]"
                      >
                        <span className={cn("mt-1 h-1 w-1 flex-shrink-0", colors.bar)} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={product.href}
                  className={cn(
                    "mt-4 inline-flex items-center gap-2 border border-white/20 px-3 py-2 font-mono text-[9px] tracking-[0.18em] text-white/70 uppercase transition-colors hover:border-white/60 hover:text-white md:mt-6 md:px-4 md:py-3 md:text-[10px]",
                    colors.text
                  )}
                >
                  Découvrir {product.name}
                  <ArrowUpRight size={14} strokeWidth={1.5} />
                </Link>
              </motion.div>
            </AnimatePresence>

            <div
              className="mt-4 flex items-center gap-2 md:mt-8"
              role="img"
              aria-label={`Progression des plateformes : ${active + 1} sur ${products.length}, ${product.name}`}
            >
              {products.map((item, index) => (
                <span
                  key={item.id}
                  className="relative h-[2px] w-7 bg-white/15 md:w-9"
                  aria-hidden="true"
                >
                  {active === index && (
                    <motion.span
                      layoutId="sticky-reveal-progress"
                      className={cn("absolute inset-0", colors.bar)}
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    />
                  )}
                </span>
              ))}
              <span className="ml-2 font-mono text-[9px] tracking-[0.2em] text-white/35 uppercase md:text-[10px]">
                0{active + 1} — 0{products.length}
              </span>
            </div>
          </div>

          <div className="relative min-h-0 h-full w-full overflow-hidden">
            {products.map((item, index) => (
              <StackedProductCard
                key={item.id}
                product={item}
                index={index}
                total={products.length}
                active={active === index}
                progress={progress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
