import { useMemo } from "react";

function TwinklingStars({ count = 400 }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2.5 + 0.6,
        delay: Math.random() * 5,
        duration: Math.random() * 3 + 2,
      })),
    [count]
  );

  return (
    <div className="stars" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          style={{
            "--star-x": `${star.x}%`,
            "--star-y": `${star.y}%`,
            "--star-size": `${star.size}px`,
            "--star-delay": `${star.delay}s`,
            "--star-duration": `${star.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default TwinklingStars;