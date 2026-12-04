/**
 * AmbientBokeh — GPU-friendly Apple Liquid Glass optical bokeh canvas.
 * Uses pure composited multi-layered radial gradients (zero CSS blur filters
 * and zero per-frame JS animations) so Liquid Glass panels stay crisp at 60fps
 * across smartphones, tablets, and desktops.
 */
export default function AmbientBokeh() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      style={{
        backgroundImage: [
          'radial-gradient(540px 420px at 88% 6%, var(--zen-bokeh-gold) 0%, transparent 72%)',
          'radial-gradient(380px 320px at 74% 16%, var(--zen-bokeh-sky) 0%, transparent 72%)',
          'radial-gradient(560px 460px at 10% 10%, var(--zen-bokeh-blue) 0%, transparent 72%)',
          'radial-gradient(480px 380px at 46% 42%, var(--zen-bokeh-sky) 0%, transparent 74%)',
          'radial-gradient(460px 380px at 86% 64%, var(--zen-bokeh-gold) 0%, transparent 74%)',
          'radial-gradient(520px 420px at 16% 88%, var(--zen-bokeh-emerald) 0%, transparent 74%)',
        ].join(', '),
      }}
    />
  );
}
