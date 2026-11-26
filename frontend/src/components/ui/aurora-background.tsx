/** Slow-moving colour blobs behind the app (aurora-background pattern from 21st.dev / Aceternity). */
export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(52,211,153,.18),transparent)] blur-3xl animate-aurora" />
      <div className="absolute top-1/3 -left-40 h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(96,165,250,.12),transparent)] blur-3xl animate-aurora [animation-delay:-6s]" />
      <div className="absolute bottom-0 -right-32 h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(245,158,11,.10),transparent)] blur-3xl animate-aurora [animation-delay:-12s]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
    </div>
  )
}
