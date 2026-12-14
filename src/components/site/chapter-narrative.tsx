"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { narrative } from "@/lib/site";

/**
 * The scroll narrative: a sticky index wired to a hairline that draws itself
 * down the section as you read. No scroll-jacking — the page scrolls at the
 * visitor's speed and the line keeps pace.
 *
 * Under reduced motion the line is hidden and every chapter is simply there.
 */
export function ChapterNarrative() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const line = lineRef.current;
    if (!section || !line) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 60%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );

      chapterRefs.current.forEach((chapter, index) => {
        if (!chapter) return;
        ScrollTrigger.create({
          trigger: chapter,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) setActive(index);
          },
        });
      });
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="narrative-heading"
      className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-20 md:px-10 lg:px-16 lg:py-28"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="narrative-heading" className="label text-ash">
              Chapters
            </h2>

            <div className="relative mt-8">
              <div aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-hairline" />
              <div
                ref={lineRef}
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-copper motion-reduce:hidden"
              />

              <ol className="relative flex flex-col gap-7 pl-6">
                {narrative.map((chapter, index) => (
                  <li
                    key={chapter.index}
                    aria-current={active === index ? "true" : undefined}
                    className="flex items-baseline gap-4"
                  >
                    <span
                      className={
                        active === index
                          ? "label text-copper-bright"
                          : "label text-ash transition-colors"
                      }
                    >
                      {chapter.index}
                    </span>
                    <span
                      className={
                        active === index
                          ? "text-sm text-bone"
                          : "text-sm text-ash transition-colors"
                      }
                    >
                      {chapter.kicker}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {narrative.map((chapter, index) => (
            <article
              key={chapter.index}
              id={`chapter-${chapter.index}`}
              ref={(element) => {
                chapterRefs.current[index] = element;
              }}
              className="py-14 first:pt-0 last:pb-0 lg:py-20 lg:first:pt-0"
            >
              <p className="label text-copper-bright">
                {chapter.index} · {chapter.kicker}
              </p>
              <h3 className="mt-6 max-w-[24ch] font-display text-display-md leading-[1.02] tracking-[-0.02em] text-balance">
                {chapter.title}
              </h3>
              <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ash">
                {chapter.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
