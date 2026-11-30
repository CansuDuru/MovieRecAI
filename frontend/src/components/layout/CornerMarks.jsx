// src/components/layout/CornerMarks.jsx
const positions = [
  'top-[80px] left-2.5',
  'top-[80px] right-10',
  'bottom-10 left-2.5',
  'bottom-10 right-10',
]

export const CornerMarks = () => (
  <>
    {positions.map((pos, i) => (
      <div
        key={i}
        aria-hidden="true"
        className={`fixed w-10 h-10 opacity-35 pointer-events-none z-[5] ${pos}`}
        style={{
          '--before-bg': 'var(--burnt)',
        }}
      >
        <span
          className="absolute w-full h-px bg-[#c9943a]"
          style={{ top: '50%' }}
        />
        <span
          className="absolute h-full w-px bg-[#c9943a]"
          style={{ left: '50%' }}
        />
      </div>
    ))}
  </>
)
