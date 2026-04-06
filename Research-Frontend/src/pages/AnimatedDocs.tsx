import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FrameElement,
  midLowerMustangClimateDocsData,
  upperMustangClimateDocsData,
} from "../data/animatedDocsData";
import docxFile from "../uploads/Upper Mustang_Climate Change.docx";
import { useSearchParams } from "react-router-dom";

const AnimatedDoc = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gsapLoaded, setGsapLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const counterRefs = useRef<Map<string, HTMLElement>>(new Map());
  const lenisRef = useRef<any>(null);
  const [searchParams] = useSearchParams();

  const docsData = useMemo(() => {
    const docsKey = searchParams.get("docs");
    return docsKey === "mid-lower"
      ? midLowerMustangClimateDocsData
      : upperMustangClimateDocsData;
  }, [searchParams]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    setGsapLoaded(true);
  }, []);

  useEffect(() => {
    if (!gsapLoaded) return;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Connect Lenis with ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
    };
  }, [gsapLoaded]);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress((scrolled / height) * 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!gsapLoaded || !containerRef.current) return;

    gsap.config({ nullTargetWarn: false, force3D: true });

    const frames = containerRef.current.querySelectorAll(".doc-frame");

    frames.forEach((frame) => {
      const layout = frame.getAttribute("data-layout");
      const pinDuration = parseInt(
        frame.getAttribute("data-pin-duration") || "1200"
      );

      if (layout === "horizontal-scroll") {
        const horizontalContent = frame.querySelector(
          ".horizontal-content"
        ) as HTMLElement;

        if (horizontalContent) {
          const scrollWidth = horizontalContent.scrollWidth - window.innerWidth;

          gsap.to(horizontalContent, {
            x: () => -scrollWidth,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top top",
              end: () => `+=${pinDuration}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              pinSpacing: true,
            },
          });
        }
      } else {
        ScrollTrigger.create({
          trigger: frame,
          start: "top top",
          end: `+=${pinDuration}`,
          pin: true,
          pinSpacing: true,
          scrub: 1,
        });

        const elements = frame.querySelectorAll(".frame-element");
        elements.forEach((element) => {
          animateElement(element, frame);
        });
      }
    });

    // Animate stat counters
    counterRefs.current.forEach((el) => {
      const targetText = el.getAttribute("data-target");
      if (!targetText) return;

      const target = parseFloat(targetText);
      const frame = el.closest(".doc-frame");

      gsap.fromTo(
        el,
        { innerText: 0 },
        {
          innerText: target,
          duration: 2,
          ease: "power2.out",
          snap: { innerText: 1 },
          scrollTrigger: {
            trigger: frame,
            start: "top 60%",
            end: "center 40%",
            scrub: 1,
            onUpdate: function (self) {
              const currentVal = gsap.getProperty(el, "innerText") as number;
              el.textContent = Math.round(currentVal).toString();
            },
          },
        }
      );
    });

    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach((trigger: any) => trigger.kill());
    };
  }, [gsapLoaded]);

  const animateElement = (element: Element, frame: Element) => {
    const enterFrom = element.getAttribute("data-enter-from");
    const exitTo = element.getAttribute("data-exit-to");
    const delay = parseFloat(element.getAttribute("data-delay") || "0");
    const duration = parseFloat(element.getAttribute("data-duration") || "1");
    const ease = element.getAttribute("data-ease") || "power2.out";

    const parallaxSpeed = parseFloat(
      element.getAttribute("data-parallax-speed") || "0"
    );
    const rotateOnScroll =
      element.getAttribute("data-rotate-on-scroll") === "true";
    const scaleOnScroll =
      element.getAttribute("data-scale-on-scroll") === "true";
    const use3D = element.getAttribute("data-use-3d") === "true";

    // Entry motion
    const entryVars = getAnimationVars(enterFrom);

    // Exit motion (optional)
    const exitVars = getAnimationVars(exitTo);

    // Base timeline for each element tied to the frame
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: frame,
        start: "top center",
        end: "bottom center",
        scrub: 1,
      },
    });

    // Start state
    tl.fromTo(
      element,
      {
        ...entryVars,
        opacity: entryVars.opacity ?? 0,
        transformPerspective: use3D ? 1000 : undefined,
      },
      {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        rotationX: 0,
        rotationY: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration,
        ease,
        delay,
        force3D: use3D,
        overwrite: "auto",
      },
      0
    );

    // Optional parallax layer movement during the same pinned frame
    if (parallaxSpeed !== 0) {
      tl.to(
        element,
        {
          y: () => parallaxSpeed * 120, // tune as you like
          ease: "none",
        },
        0
      );
    }

    if (rotateOnScroll) {
      tl.to(
        element,
        {
          rotation: "+=180",
          ease: "none",
        },
        0
      );
    }

    if (scaleOnScroll) {
      tl.to(
        element,
        {
          scale: 1.15,
          ease: "none",
        },
        0
      );
    }

    // Optional exit at the end of the frame
    if (exitTo) {
      tl.to(
        element,
        {
          ...exitVars,
          opacity: 0,
          duration: Math.max(0.6, duration * 0.8),
          ease: "power2.in",
        },
        0.75
      );
    }
  };

  function getAnimationVars(direction: string | null) {
    if (!direction) return {};
    const distance = 120;

    switch (direction) {
      case "left":
        return { x: -distance, opacity: 0 };
      case "right":
        return { x: distance, opacity: 0 };
      case "up":
        return { y: distance, opacity: 0 };
      case "down":
        return { y: -distance, opacity: 0 };
      case "zoom-in":
        return { scale: 0.5, opacity: 0 };
      case "zoom-out":
        return { scale: 1.6, opacity: 0 };
      case "fade":
        return { opacity: 0 };
      case "blur":
        return { filter: "blur(18px)", opacity: 0 };
      case "rotate":
        return { rotation: -25, opacity: 0 };
      case "scale":
        return { scale: 0.85, opacity: 0 };
      case "flip":
        return { rotationY: 90, opacity: 0, transformPerspective: 1000 };
      case "bounce":
        return { y: -180, opacity: 0 };
      case "elastic":
        return { scale: 0.6, opacity: 0 };
      default:
        return {};
    }
  }

  if (!gsapLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-white text-3xl font-light animate-pulse">
          Loading experience...
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="bg-black overflow-x-hidden relative">
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-800 z-50">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <a
        href={docxFile}
        download
        className="fixed bottom-8 left-8 z-50 px-4 py-2 rounded-full border border-white/20 bg-white/10 text-white text-sm hover:bg-white/20 backdrop-blur"
      >
        Download Docx
      </a>

      <div className="fixed bottom-8 right-8 text-white text-sm font-light z-40 opacity-50">
        Scroll to explore
      </div>

      <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-black to-gray-900" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)]" />
        </div>
        <div className="relative text-center space-y-8 px-8 z-10">
          <h1 className="text-8xl md:text-9xl font-black tracking-tight">
            <span className="block bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              {docsData.metadata?.title}
            </span>
          </h1>
          <p className="text-3xl md:text-4xl text-gray-400 font-light tracking-wide">
            {docsData.metadata?.description}
          </p>
          <div className="mt-16 flex flex-col items-center gap-4 animate-bounce">
            <div className="w-px h-16 bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
            <span className="text-blue-400 text-2xl">↓</span>
          </div>
        </div>
      </div>

      {docsData.categories.map((category) => (
        <div key={category.id}>
          <div className="min-h-[40vh] flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black" />
            <div className="relative text-center px-8 z-10">
              <h2
                className="text-6xl md:text-7xl font-black mb-6 tracking-tight"
                style={{ color: category.color }}
              >
                {category.title}
              </h2>
              <p className="text-2xl text-gray-400 font-light max-w-3xl mx-auto">
                {category.description}
              </p>
            </div>
          </div>

          {category.topics.map((topic) => (
            <div key={topic.id}>
              {topic.frames.map((frame) => {
                const isHorizontal = frame.layout === "horizontal-scroll";

                return (
                  <div
                    key={frame.id}
                    className="doc-frame relative min-h-screen flex items-center justify-center"
                    data-frame={frame.id}
                    data-layout={frame.layout}
                    data-pin-duration={frame.pinDuration || 1200}
                    style={{ backgroundColor: frame.backgroundColor || "#000" }}
                  >
                    {frame.backgroundImage && (
                      <>
                        <div
                          className="absolute inset-0 bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${frame.backgroundImage})`,
                            filter: `blur(${
                              frame.backgroundBlur || 0
                            }px) brightness(0.4)`,
                            transform: "scale(1.05)",
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
                      </>
                    )}

                    {isHorizontal ? (
                      <div className="horizontal-content relative flex items-center h-screen gap-12 pl-12">
                        {frame.elements.map((element) => (
                          <FrameElementComponent
                            key={element.id}
                            element={element}
                            isHorizontal={true}
                            counterRefs={counterRefs}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="relative w-full h-full flex items-center justify-center px-8">
                        {frame.elements.map((element) => (
                          <FrameElementComponent
                            key={element.id}
                            element={element}
                            isHorizontal={false}
                            counterRefs={counterRefs}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ))}

      <div className="min-h-[50vh] bg-gradient-to-b from-black to-gray-950 flex items-center justify-center">
        <div className="text-center space-y-6">
          <p className="text-3xl text-gray-500 font-light">End of Story</p>
          <p className="text-lg text-gray-600">Scroll up to revisit</p>
          <div className="mt-8 flex flex-col items-center gap-4 opacity-30">
            <span className="text-gray-600 text-2xl">↑</span>
            <div className="w-px h-16 bg-gradient-to-t from-transparent via-gray-700 to-transparent" />
          </div>
        </div>
      </div>
    </div>
  );
};

const FrameElementComponent = ({ element, isHorizontal, counterRefs }: any) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (element.type === "stat" && elementRef.current && element.text) {
      counterRefs.current.set(element.id, elementRef.current);
    }
  }, [element.id, element.type, element.text, counterRefs]);

  const getPositionStyles = (): React.CSSProperties => {
    const styles: React.CSSProperties = {
      position: isHorizontal ? "relative" : "absolute",
      zIndex: element.zIndex || 1,
      flexShrink: 0,
    };

    if (!isHorizontal) {
      if (element.x)
        styles.left =
          typeof element.x === "number" ? `${element.x}px` : element.x;
      if (element.y)
        styles.top =
          typeof element.y === "number" ? `${element.y}px` : element.y;
    }

    if (element.width)
      styles.width =
        typeof element.width === "number"
          ? `${element.width}px`
          : element.width;
    if (element.height)
      styles.height =
        typeof element.height === "number"
          ? `${element.height}px`
          : element.height;

    return styles;
  };

  const baseClasses = "frame-element transition-opacity duration-500";
  const dataAttrs = {
    "data-enter-from": element.enterFrom,
    "data-delay": element.delay,
    "data-duration": element.duration,
  };

  if (element.type === "image") {
    return (
      <img
        src={element.imageUrl}
        alt={element.id}
        className={`${baseClasses} object-cover rounded-xl shadow-2xl border border-white/10`}
        style={getPositionStyles()}
        {...dataAttrs}
        loading="eager"
      />
    );
  }

  if (element.type === "stat") {
    return (
      <div
        ref={elementRef}
        className={`${baseClasses} font-black text-center tracking-tight`}
        style={{
          ...getPositionStyles(),
          fontSize: element.fontSize,
          fontWeight: element.fontWeight,
          color: element.color,
          textShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}
        {...dataAttrs}
        data-target={element.text}
      >
        0
      </div>
    );
  }

  if (element.type === "title") {
    return (
      <h2
        className={`${baseClasses} font-black text-center tracking-tight leading-none`}
        style={{
          ...getPositionStyles(),
          fontSize: element.fontSize,
          fontWeight: element.fontWeight,
          color: element.color,
          textShadow: "0 8px 32px rgba(0,0,0,0.8)",
        }}
        {...dataAttrs}
      >
        {element.text}
      </h2>
    );
  }

  if (element.type === "subtitle") {
    return (
      <h3
        className={`${baseClasses} font-light text-center tracking-wide mt-40`}
        style={{
          ...getPositionStyles(),
          fontSize: element.fontSize,
          color: element.color,
          textShadow: "0 4px 16px rgba(0,0,0,0.6)",
        }}
        {...dataAttrs}
      >
        {element.text}
      </h3>
    );
  }

  if (element.type === "body") {
    return (
      <p
        className={`${baseClasses} leading-relaxed text-center font-light`}
        style={{
          ...getPositionStyles(),
          fontSize: element.fontSize,
          color: element.color,
          textShadow: "0 2px 12px rgba(0,0,0,0.7)",
        }}
        {...dataAttrs}
      >
        {element.text}
      </p>
    );
  }

  return (
    <div
      className={`${baseClasses} font-medium text-center`}
      style={{
        ...getPositionStyles(),
        fontSize: element.fontSize,
        fontWeight: element.fontWeight,
        color: element.color,
      }}
      {...dataAttrs}
    >
      {element.text}
    </div>
  );
};

function getAnimationVars(direction: string | undefined) {
  if (!direction) return {};
  const distance = 80;
  switch (direction) {
    case "left":
      return { x: -distance };
    case "right":
      return { x: distance };
    case "up":
      return { y: distance };
    case "down":
      return { y: -distance };
    case "zoom-in":
      return { scale: 0.6 };
    case "zoom-out":
      return { scale: 1.4 };
    case "fade":
      return {};
    case "blur":
      return { filter: "blur(15px)" };
    case "flip":
      return { rotationY: 90 };
    case "bounce":
      return { y: -120 };
    default:
      return {};
  }
}

export default AnimatedDoc;
