// Living background behind every page: soft drifting color orbs + a faint grid, per world.
// Sits at -z-10 inside an `isolate` root, so it never covers content or catches clicks.
const ORBS = {
  public: ['bg-emerald-300/40', 'bg-navy-300/40', 'bg-sand-300/50'],
  owner: ['bg-terracotta-300/40', 'bg-sand-300/60', 'bg-emerald-200/40'],
  investor: ['bg-emerald-300/35', 'bg-navy-300/45', 'bg-gold-200/40'],
  admin: ['bg-navy-200/45', 'bg-emerald-200/35', 'bg-sand-200/45'],
}

export default function Ambient({ world = 'public' }) {
  const [a, b, c] = ORBS[world] || ORBS.public
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className={`absolute -start-40 -top-40 h-[38rem] w-[38rem] animate-drift rounded-full blur-3xl ${a}`} />
      <div className={`absolute -end-48 top-1/4 h-[34rem] w-[34rem] animate-drift rounded-full blur-3xl [animation-delay:-8s] ${b}`} />
      <div className={`absolute -bottom-48 start-1/4 h-[30rem] w-[30rem] animate-drift rounded-full blur-3xl [animation-delay:-15s] ${c}`} />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(12_30_60/0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgb(12_30_60/0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
    </div>
  )
}
