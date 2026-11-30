// src/components/favourites/StarRating.jsx

export const StarRating = ({ rating, onRate, size = 'sm' }) => {
  const sizeClass = size === 'lg' ? 'text-[1.1rem]' : 'text-[0.75rem]'

  return (
    <div className="flex gap-0.5" aria-label={`Puan: ${rating} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <button
          key={i}
          onClick={(e) => {
            e.stopPropagation()
            onRate?.(i + 1)
          }}
          aria-label={`${i + 1} yıldız ver`}
          className={`
            ${sizeClass} cursor-pointer transition-transform duration-150
            hover:scale-125 bg-transparent border-none p-0
            ${i < rating ? 'text-[#c9943a]' : 'text-[#5c4a2a]'}
          `}
        >
          ★
        </button>
      ))}
    </div>
  )
}
