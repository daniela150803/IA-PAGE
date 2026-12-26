import { useEffect, useRef, type RefObject } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { animateNetwork } from "./network";

export interface Landmarks {
  services: RefObject<HTMLElement | null>;
  plans: RefObject<HTMLElement | null>;
  questions: RefObject<HTMLDivElement | null>;
}

export default function TechWorld({
  flight,
  landmarks,
}: {
  flight: MotionValue<number>;
  landmarks: Landmarks;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: route } = useScroll();
  const { scrollYProgress: network } = useScroll({
    target: landmarks.services,
    offset: ["start 175%", "start 15%"],
  });
  const { scrollYProgress: grid } = useScroll({
    target: landmarks.plans,
    offset: ["start 135%", "start 14%"],
  });
  const { scrollYProgress: exit } = useScroll({
    target: landmarks.questions,
    offset: ["start 82%", "end 10%"],
  });
  // Keep the scene changes aligned with the content even when cards wrap or an FAQ expands.
  const camera = useTransform(() => flight.get() + network.get() + grid.get() + exit.get());
  const scale = useTransform(camera, [0, 0.6, 3.4, 4], [1, 1.75, 1.8, 1]);
  const opacity = useTransform(camera, [0, 0.28, 0.56, 3.38, 4], [1, 0.78, 0, 0, 0.78]);
  const shading = useTransform(camera, [0, 0.36, 0.49, 1, 3.25, 4], [1, 1, 0.14, 0.46, 0.48, 1]);
  useEffect(() => {
    if (!ref.current || reduced) return;
    return animateNetwork(ref.current, camera, route);
  }, [camera, route, reduced]);
  return (
    <div className="world" aria-hidden="true">
      <motion.div className="circuit-city" style={reduced ? {} : { scale, opacity }} />
      {!reduced && <canvas ref={ref} />}
      <motion.div className="readability" style={reduced ? {} : { opacity: shading }} />
    </div>
  );
}
