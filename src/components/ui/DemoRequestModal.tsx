"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

type DemoProduct = "lcpi" | "atlas" | "igniscore" | "general";
type OpenDemoRequest = (product?: DemoProduct) => void;

const DemoRequestContext = createContext<OpenDemoRequest | null>(null);
const lcpiReleaseDate = Date.UTC(2026, 11, 28);

function getProductFromPath(pathname: string): DemoProduct {
  if (pathname.startsWith("/produits/lcpi")) return "lcpi";
  if (pathname.startsWith("/produits/atlas")) return "atlas";
  if (pathname.startsWith("/produits/igniscore")) return "igniscore";
  if (pathname === "/") return "lcpi";
  return "general";
}

function getCountdown(now: number) {
  const secondsLeft = Math.max(0, Math.floor((lcpiReleaseDate - now) / 1000));

  return {
    days: Math.floor(secondsLeft / 86_400),
    hours: Math.floor((secondsLeft % 86_400) / 3_600),
    minutes: Math.floor((secondsLeft % 3_600) / 60),
    seconds: secondsLeft % 60,
  };
}

function formatTime(value: number) {
  return String(value).padStart(2, "0");
}

export function DemoRequestProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState<DemoProduct>("lcpi");
  const [now, setNow] = useState(0);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openDemoRequest = useCallback<OpenDemoRequest>(
    (requestedProduct) => {
      const activeElement = document.activeElement;
      triggerRef.current =
        activeElement instanceof HTMLElement ? activeElement : null;
      setProduct(requestedProduct ?? getProductFromPath(pathname));
      setNow(Date.now());
      setIsOpen(true);
    },
    [pathname]
  );

  useEffect(() => {
    if (!isOpen || product !== "lcpi") return;

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen || !triggerRef.current) return;
    triggerRef.current.focus();
    triggerRef.current = null;
  }, [isOpen]);

  const countdown = getCountdown(now);
  const productName =
    product === "lcpi"
      ? "LCPI"
      : product === "atlas"
        ? "Atlas"
        : product === "igniscore"
          ? "IgnisCore"
          : "IntrepidCore";

  return (
    <DemoRequestContext.Provider value={openDemoRequest}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-request-title"
              className="relative w-full max-w-lg border border-white/15 bg-[#080808] p-6 text-white shadow-2xl sm:p-9"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <button
                type="button"
                autoFocus
                onClick={() => setIsOpen(false)}
                aria-label="Fermer la fenêtre"
                className="absolute right-4 top-4 p-2 text-white/50 transition-colors hover:text-white"
              >
                <X size={18} strokeWidth={1.5} />
              </button>

              <p className="mb-4 font-mono text-[10px] tracking-[0.25em] text-white/40 uppercase">
                Disponibilité
              </p>
              <h2
                id="demo-request-title"
                className="mb-4 pr-8 text-3xl font-medium tracking-tight sm:text-4xl"
              >
                {productName}
              </h2>

              {product === "lcpi" ? (
                <>
                  <p className="text-sm leading-relaxed text-white/65 sm:text-base">
                    La première version de LCPI sera disponible à partir du 28
                    décembre 2026.
                  </p>
                  {countdown.days + countdown.hours + countdown.minutes + countdown.seconds > 0 ? (
                    <div className="mt-7 grid grid-cols-4 gap-2 sm:gap-3" aria-label="Compte à rebours avant la sortie de LCPI">
                      {[
                        { label: "Jours", value: countdown.days },
                        { label: "Heures", value: countdown.hours },
                        { label: "Minutes", value: countdown.minutes },
                        { label: "Secondes", value: countdown.seconds },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="border border-white/10 bg-white/[0.03] px-2 py-3 text-center"
                        >
                          <div className="font-mono text-xl tabular-nums text-cyan sm:text-2xl">
                            {formatTime(item.value)}
                          </div>
                          <div className="mt-1 font-mono text-[8px] tracking-[0.12em] text-white/40 uppercase sm:text-[9px]">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 border-t border-white/10 pt-5 text-sm text-cyan">
                      La première version de LCPI est disponible depuis le 28
                      décembre 2026.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm leading-relaxed text-white/65 sm:text-base">
                  Aucune date de sortie n&apos;est encore prévue pour {productName}.
                </p>
              )}

              {product === "lcpi" && (
                <div className="mt-7 flex flex-col items-center gap-4">
                  <a
                    href="https://lcpi-beta.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[10px] tracking-[0.12em] text-white/55 uppercase underline decoration-white/30 underline-offset-4 transition-colors hover:text-white"
                  >
                    Devenir beta testeur
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="border border-white/20 px-5 py-3 font-mono text-[9px] tracking-[0.2em] text-white/70 uppercase transition-colors hover:border-white/60 hover:text-white"
                  >
                    Fermer
                  </button>
                </div>
              )}

              {product !== "lcpi" && (
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="mt-8 border border-white/20 px-5 py-3 font-mono text-[9px] tracking-[0.2em] text-white/70 uppercase transition-colors hover:border-white/60 hover:text-white"
                >
                  Fermer
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoRequestContext.Provider>
  );
}

export function useDemoRequest() {
  const openDemoRequest = useContext(DemoRequestContext);
  if (!openDemoRequest) {
    throw new Error("useDemoRequest must be used within DemoRequestProvider");
  }
  return openDemoRequest;
}

export function DemoRequestButton({
  product,
  className,
  children,
}: {
  product?: DemoProduct;
  className: string;
  children: ReactNode;
}) {
  const openDemoRequest = useDemoRequest();

  return (
    <button
      type="button"
      onClick={() => openDemoRequest(product)}
      className={className}
    >
      {children}
    </button>
  );
}
