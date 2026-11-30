// src/components/shared/Toast.jsx
export const Toast = ({ visible, message }) => (
  <div
    role="status"
    aria-live="polite"
    className={`
      fixed bottom-8 left-1/2 z-[500]
      -translate-x-1/2 transition-all duration-300 ease-out
      bg-[#0d0a05] border border-[rgba(201,148,58,0.4)]
      text-[#e2d4b7] font-elite text-[0.68rem] tracking-[0.2em]
      px-[22px] py-3 whitespace-nowrap pointer-events-none
      shadow-[0_4px_24px_rgba(0,0,0,0.5)]
      ${visible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-5'
      }
    `}
  >
    <span className="text-[#e88080] mr-1.5">♥</span>
    {message}
  </div>
)
