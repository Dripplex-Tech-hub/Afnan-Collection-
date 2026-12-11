import { useCallback, useEffect, useState } from "react";

type Slide = { id: string; url: string; alt: string; href?: string };

export function AdvertisingSlideshow({ slides }: { slides: Slide[] }) {
  const [rotation, setRotation] = useState<{ id: string | undefined; remaining: string[] }>({
    id: undefined,
    remaining: [],
  });
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const current = slides.find((slide) => slide.id === rotation.id) ?? slides[0];
  const ids = JSON.stringify(slides.map((slide) => slide.id));

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  const next = useCallback(() => {
    const choices: string[] = JSON.parse(ids);
    if (choices.length < 2) return;
    setRotation((previous) => {
      const currentId = previous.id ?? choices[0];
      const unshown = previous.remaining.filter((id) => choices.includes(id) && id !== currentId);
      const candidates = unshown.length ? unshown : choices.filter((id) => id !== currentId);
      const id = candidates[Math.floor(Math.random() * candidates.length)];
      return { id, remaining: candidates.filter((other) => other !== id) };
    });
  }, [ids]);

  useEffect(() => {
    const choices: string[] = JSON.parse(ids);
    if (choices.length < 2 || paused || reducedMotion) return;
    setRotation((previous) => {
      if (previous.id && choices.includes(previous.id)) return previous;
      const id = choices[Math.floor(Math.random() * choices.length)];
      return { id, remaining: choices.filter((other) => other !== id) };
    });
    const timer = window.setInterval(() => {
      if (!document.hidden) next();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [ids, paused, reducedMotion, next]);

  if (!current) return null;
  const pictures = slides.map((slide) => (
    <img
      key={slide.id}
      src={slide.url}
      alt={slide.id === current.id ? slide.alt : ""}
      aria-hidden={slide.id !== current.id}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${slide.id === current.id ? "opacity-100" : "opacity-0"}`}
    />
  ));
  return (
    <div aria-label="Featured photographs">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {current.href ? (
          <a href={current.href} className="absolute inset-0" aria-label={current.alt}>
            {pictures}
          </a>
        ) : (
          pictures
        )}
      </div>
      {slides.length > 1 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {!reducedMotion ? (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              className="min-h-11 rounded-md border px-3 text-sm"
            >
              {paused ? "Play slideshow" : "Pause slideshow"}
            </button>
          ) : null}
          <button type="button" onClick={next} className="min-h-11 rounded-md border px-3 text-sm">
            Next photograph
          </button>
        </div>
      ) : null}
    </div>
  );
}
