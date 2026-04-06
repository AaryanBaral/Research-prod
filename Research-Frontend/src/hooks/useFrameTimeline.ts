import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Frame, FrameElement, Direction } from "@/data/animatedDocsTypes";

gsap.registerPlugin(ScrollTrigger);

const directionMap = {
    left: { x: -120 },
    right: { x: 120 },
    up: { y: -120 },
    down: { y: 120 },
    "zoom-in": { scale: 0.85 },
    "zoom-out": { scale: 1.25 },
    fade: { autoAlpha: 0 },
    rotate: { rotation: -25, autoAlpha: 0 },
};

const resolveFrom = (dir?: Direction) => {
    if (!dir) return { autoAlpha: 0, y: 40 };
    return directionMap[dir] ?? { autoAlpha: 0, y: 40 };
};

const resolveTo = (dir?: Direction) => {
    if (!dir) return { autoAlpha: 0, y: -40 };
    return directionMap[dir] ?? { autoAlpha: 0, y: -40 };
};

export function useFrameTimeline(
    frames: Frame[],
    frameRefs: React.MutableRefObject<(HTMLDivElement | null)[]>,
    stageRef: React.RefObject<HTMLDivElement>
) {
    return () => {
        if (!stageRef.current) return;

        const ctx = gsap.context(() => {
            const sections = frameRefs.current.filter(Boolean) as HTMLDivElement[];
            if (!sections.length) return;

            // Reset all visual states
            sections.forEach((section, idx) => {
                gsap.set(section, {
                    autoAlpha: idx === 0 ? 1 : 0,
                    zIndex: sections.length - idx,
                });

                const elementNodes = section.querySelectorAll("[data-element-id]");
                gsap.set(elementNodes, { autoAlpha: idx === 0 ? 1 : 0 });
            });

            // Master timeline (scroll-controlled)
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

            frames.forEach((frame, i) => {
                const section = sections[i];
                const nextSection = sections[i + 1];
                if (!nextSection) return;

                const label = `frame-${i}`;
                tl.add(label);

                const currentElements: FrameElement[] = frame.elements;
                const nextElements: FrameElement[] = frames[i + 1].elements;

                // ENTER next frame elements
                nextElements.forEach((el) => {
                    const dom = nextSection.querySelector(`[data-element-id="${el.id}"]`);
                    if (!dom) return;

                    tl.fromTo(
                        dom,
                        {
                            autoAlpha: 0,
                            ...resolveFrom(el.enterFrom),
                        },
                        {
                            autoAlpha: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                            rotation: 0,
                            duration: el.duration ?? 0.9,
                            ease: el.ease ?? "power3.out",
                        },
                        `${label}+=${el.delay ?? 0.1}`
                    );
                });

                // EXIT current frame elements
                currentElements.forEach((el) => {
                    const dom = section.querySelector(`[data-element-id="${el.id}"]`);
                    if (!dom) return;

                    tl.to(
                        dom,
                        {
                            autoAlpha: 0,
                            ...resolveTo(el.exitTo ?? el.enterFrom),
                            duration: el.duration ?? 0.8,
                        },
                        `${label}+=0.35`
                    );
                });
            });

            ScrollTrigger.create({
                animation: tl,
                trigger: stageRef.current,
                start: "top top",
                end: () => `+=${frames.length * 2000}`,
                scrub: true,
                markers: true
            });
        }, stageRef);

        return () => ctx.revert();
    };
}
