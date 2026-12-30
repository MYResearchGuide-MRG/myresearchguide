import Link from "next/link";

// Shared card layout for the auth pages.
export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative min-h-screen bg-site-background overflow-x-hidden !text-white flex items-center justify-center !px-4 !py-16">
      <div className="!absolute !inset-0 !bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_55%)]" />
      <div className="!relative !w-full !max-w-md">
        <div className="!text-center !mb-8">
          <Link
            href="/"
            className="!inline-block !text-2xl !font-bold !tracking-tighter !text-white !no-underline"
          >
            MYResearchGuide
          </Link>
          <p className="!text-xs !uppercase !tracking-[0.2em] !text-muted-foreground !mt-1">
            Member portal
          </p>
        </div>

        <div className="!bg-card !rounded-xl !border !border-border !p-8 !shadow-2xl !shadow-black/60">
          <h1 className="!text-4xl !font-bold !tracking-tighter !mb-1">{title}</h1>
          {subtitle ? (
            <p className="!text-sm !text-muted-foreground !mb-6">{subtitle}</p>
          ) : null}
          {children}
        </div>

        <p className="!text-center !text-xs !text-zinc-600 !mt-6">
          <Link href="/" className="!text-muted-foreground hover:!opacity-[.78] !no-underline !transition-opacity !duration-200">
            ← Back to site
          </Link>
        </p>
      </div>
    </main>
  );
}

export const inputClass =
  "!w-full !bg-background !text-foreground !border !border-input !rounded-lg !px-4 !py-3 !text-sm !outline-none focus:!border-white/40 !transition-colors !placeholder-muted-foreground";

export const primaryBtnClass =
  "!w-full !bg-primary !text-primary-foreground !rounded-lg !py-3 !text-sm !font-bold !transition-colors hover:!bg-zinc-200 disabled:!opacity-50 disabled:!cursor-not-allowed !cursor-pointer";
