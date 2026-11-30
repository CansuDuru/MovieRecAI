// src/components/layout/Scanlines.jsx
export const Scanlines = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-[998]"
    style={{
      background:
        'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
    }}
  />
)
