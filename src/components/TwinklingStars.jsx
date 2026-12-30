import { useMemo } from "react";

function TwinklingStars({ count = 400 }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 0.6,
        delay: Math.random() * 5,
        duration: Math.random() * 3 + 2,
      })),
    [count]
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <style>{`@keyframes twinkle { to { opacity: 0.9; } }`}</style>

      {stars.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full bg-white opacity-20 animate-[twinkle_var(--star-duration)_ease-in-out_var(--star-delay)_infinite_alternate] motion-reduce:animate-none motion-reduce:opacity-60"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            "--star-delay": `${star.delay}s`,
            "--star-duration": `${star.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default TwinklingStars;