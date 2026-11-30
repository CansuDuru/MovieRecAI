// src/components/shared/States.jsx

export const LoadingDots = () => (
  <div className="flex gap-1 items-center py-2.5 px-3.5">
    <div className="typing-dot" />
    <div className="typing-dot" />
    <div className="typing-dot" />
  </div>
)

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center gap-3 py-8 text-center">
    <span className="text-2xl">⚠️</span>
    <p className="font-elite text-[0.7rem] tracking-widest text-[#8a7458] uppercase">
      {message || 'Bir hata oluştu'}
    </p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="font-elite text-[0.6rem] tracking-widest text-[#c9943a] uppercase
                   border border-[rgba(201,148,58,0.3)] px-4 py-2
                   hover:border-[#c9943a] transition-colors"
      >
        Tekrar Dene
      </button>
    )}
  </div>
)
