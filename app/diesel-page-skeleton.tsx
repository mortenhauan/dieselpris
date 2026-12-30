const PulseBlock = ({ className }: { className?: string }) => (
  <div
    className={`animate-pulse rounded-2xl bg-muted/70 motion-reduce:animate-none ${className ?? ""}`}
    aria-hidden
  />
);

export const DieselPageSkeleton = () => (
  <main aria-busy="true">
    <output className="sr-only">Laster dieselpriser og markedsdata…</output>

    <section className="pt-8 pb-12 md:pt-12 md:pb-16">
      <div className="mx-auto max-w-6xl space-y-7 px-6">
        <div className="max-w-3xl space-y-3">
          <PulseBlock className="h-4 w-48" />
          <PulseBlock className="h-12 w-full max-w-md" />
          <PulseBlock className="h-14 w-full max-w-xl" />
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          <PulseBlock className="h-56 md:h-60 lg:col-span-5" />
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <PulseBlock className="h-56 md:h-60" />
            <PulseBlock className="h-56 md:h-60" />
          </div>
        </div>
      </div>
    </section>

    <section className="border-t border-border bg-secondary/45 py-14 md:py-20">
      <div className="mx-auto max-w-6xl space-y-8 px-6">
        <div className="max-w-xl space-y-3">
          <PulseBlock className="h-8 w-64" />
          <PulseBlock className="h-12 w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-5">
          <PulseBlock className="h-[400px] lg:col-span-3" />
          <PulseBlock className="h-[400px] lg:col-span-2" />
        </div>
      </div>
    </section>

    <section className="border-t border-border bg-background py-14 md:py-20">
      <div className="mx-auto max-w-6xl space-y-8 px-6">
        <div className="max-w-xl space-y-3">
          <PulseBlock className="h-8 w-56" />
          <PulseBlock className="h-12 w-full" />
        </div>
        <PulseBlock className="h-80 w-full" />
      </div>
    </section>
  </main>
);
