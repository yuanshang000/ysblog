"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type BannerSlide = {
  oid: number;
  uid: string;
  title: string;
  photoUrl: string;
  type: number;
  outsideLink: string | null;
};

export default function Banner({ slides }: { slides: BannerSlide[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(
      () => setIndex((v) => (v + 1) % slides.length),
      5000
    );
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) {
    return (
      <div className="banner">
        <div className="mogu-carousel">
          <div className="mogu-slide active">
            <img src="/static/covers/cover-1.svg" alt="源殇博客" />
          </div>
        </div>
      </div>
    );
  }

  function go(slide: BannerSlide) {
    if (slide.type === 1 && slide.outsideLink) {
      window.open(slide.outsideLink, "_blank", "noopener,noreferrer");
    } else {
      router.push(`/info/${slide.oid}`);
    }
  }

  return (
    <div className="banner">
      <div className="mogu-carousel">
        {slides.map((slide, i) => (
          <div
            key={slide.uid}
            className={`mogu-slide${i === index ? " active" : ""}`}
          >
            <img
              src={slide.photoUrl || "/static/covers/cover-1.svg"}
              alt={slide.title}
              onClick={() => go(slide)}
            />
            <div className="mogu-slide-title" onClick={() => go(slide)}>
              {slide.title}
            </div>
          </div>
        ))}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              className="mogu-carousel-arrow prev"
              aria-label="上一张"
              onClick={() =>
                setIndex((v) => (v - 1 + slides.length) % slides.length)
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="mogu-carousel-arrow next"
              aria-label="下一张"
              onClick={() => setIndex((v) => (v + 1) % slides.length)}
            >
              ›
            </button>
            <div className="mogu-carousel-dots">
              {slides.map((slide, i) => (
                <button
                  key={slide.uid}
                  type="button"
                  aria-label={`第 ${i + 1} 张`}
                  className={i === index ? "active" : ""}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
