/**
 * Static backdrop used whenever the WebGL hero is not running: while the lazy
 * chunk loads, for reduced-motion / save-data visitors, and after a WebGL
 * failure or context loss. Pixel-identical to the previous Suspense fallback.
 */
export default function HeroFallback() {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse at 50% 40%, rgba(184,195,154,0.08) 0%, transparent 65%)',
      }}
    />
  )
}
