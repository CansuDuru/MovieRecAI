// src/components/shared/Button.jsx

export const PrimaryButton = ({ children, onClick, disabled, className = '', ...rest }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      btn-primary-shadow relative overflow-hidden
      bg-[#c9943a] text-[#1a1209]
      border-none px-8 py-3.5
      font-elite text-[0.75rem] tracking-[0.25em] uppercase
      cursor-pointer transition-all duration-200
      hover:bg-[#d4681e] hover:-translate-x-px hover:-translate-y-px
      hover:shadow-[3px_3px_0_#5c4a2a]
      disabled:opacity-50 disabled:cursor-not-allowed
      disabled:hover:translate-x-0 disabled:hover:translate-y-0
      disabled:hover:shadow-none disabled:hover:bg-[#c9943a]
      ${className}
    `}
    {...rest}
  >
    {children}
  </button>
)

export const GhostButton = ({ children, onClick, disabled, className = '', ...rest }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      bg-transparent text-[#e2d4b7] border border-[#5c4a2a]
      px-6 py-3.5
      font-elite text-[0.75rem] tracking-[0.2em] uppercase
      cursor-pointer transition-all duration-200
      hover:border-[#8a7458] hover:text-[#f0e8d5]
      disabled:opacity-50 disabled:cursor-not-allowed
      ${className}
    `}
    {...rest}
  >
    {children}
  </button>
)
