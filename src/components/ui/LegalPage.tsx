interface LegalPageProps {
  title: string;
  sections: string[];
}

export function LegalPage({ title, sections }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-black px-6 pb-24 pt-32 text-white sm:px-8 md:px-12 md:pt-40">
      <div className="mx-auto max-w-[960px]">
        <p className="mb-5 font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">
          IntrepidCore
        </p>
        <h1 className="mb-12 text-4xl font-medium tracking-tight sm:text-5xl md:mb-16 md:text-6xl">
          {title}
        </h1>
        <div>
          {sections.map((section) => (
            <section key={section} className="border-t border-white/10 py-6 md:py-8">
              <h2 className="text-lg font-medium text-white/80 md:text-xl">
                {section}
              </h2>
              <div aria-hidden="true" className="min-h-16 md:min-h-20" />
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
