export function HeroHeader() {
  return (
    <header className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-carbon/80 backdrop-blur">
      <div className="flex items-baseline gap-5">
        <h1 className="font-display font-bold text-xl tracking-tight">
          <span className="text-white">BROWSER</span>{" "}
          <span className="text-cyan-neon text-shadow-neon-cyan">MOCAP</span>
        </h1>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/40 hidden sm:inline">
          v0.1 · 33-LM BlazePose · WebGL GPU
        </span>
      </div>
      <a
        href="https://github.com/zju3dv/EasyMocap"
        target="_blank"
        rel="noreferrer"
        className="group flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-white/60 hover:text-magenta-neon transition"
      >
        <span className="text-white/30 hidden sm:inline">PRO PIPELINE →</span>
        <span className="border border-white/15 group-hover:border-magenta-neon px-2 py-1 transition">
          ZJU3DV / EasyMocap
        </span>
      </a>
    </header>
  );
}
