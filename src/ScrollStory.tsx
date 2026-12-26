import RobotView from "./RobotView";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { services, process } from "./content";

// A short entrance, distinct from the longer scroll-scrubbed scenes.
export function Reveal({
  children,
  className,
  delay = 0,
  side = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  side?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, x: side * 24, y: side ? 0 : 22 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -24px" }}
      transition={{ duration: 0.62, delay, ease: [0.2, 0.78, 0.26, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ServiceTile({ index, step }: { index: number; step: MotionValue<number> }) {
  const Icon = services[index].icon;
  const angle = useTransform(step, (v) => ((index - v) * Math.PI) / 2);
  const x = useTransform(angle, (a) => `${Math.sin(a) * 240}%`);
  const y = useTransform(angle, (a) => `${Math.cos(a) * 95}%`);
  const z = useTransform(angle, (a) => Math.cos(a) * 95);
  const rotation = useTransform(angle, (a) => Math.sin(a) * -34);
  const size = useTransform(angle, (a) => 0.87 + Math.cos(a) * 0.18);
  return (
    <motion.div className="service-tile" style={{ x, y, z, rotateY: rotation, scale: size }}>
      <Icon strokeWidth={1.65} />
    </motion.div>
  );
}

function ServiceDescription({ index, step }: { index: number; step: MotionValue<number> }) {
  const { name, text, tags, icon: Icon } = services[index];

  const scale = useTransform(step, [index - 1, index, index + 1], [0.935, 1, 0.935]);
  const dot = useTransform(step, [index - 1, index, index + 1], ["#7184af", "#70edff", "#7184af"]);
  return (
    <article className="service-step">
      <motion.i style={{ backgroundColor: dot }} />
      <motion.div style={{ scale, transformOrigin: "left center" }}>
        <small>
          <Icon size={20} /> Servicio 0{index + 1}
        </small>
        <h3>{name}</h3>
        <p>{text}</p>
        {tags && (
          <div className="flex gap-2 flex-wrap mt-5">
            {tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </article>
  );
}

export function ServiceStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Match the center of each equal-height row to the center of the sticky illustration.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["0.125 60%", "0.875 60%"] });
  const step = useTransform(scrollYProgress, (v) => {
    const position = v * 3;
    const fraction = position % 1;
    return Math.floor(position) + fraction * fraction * (3 - 2 * fraction);
  });
  const rotate = useTransform(step, [0, 1, 2, 3], [8, -9, 10, -4]);
  const turn = useTransform(step, [0, 1, 2, 3], [12, -19, 13, -12]);
  const lift = useTransform(step, (v) => Math.sin(v * Math.PI) * -16);
  return (
    <div className="service-story">
      {!reduced && (
        <div className="service-sticky" aria-hidden="true">
          <div className="service-orbit">
            <motion.div className="orbit-grid" style={{ rotate: turn }} />
            <motion.div className="service-bot" style={{ rotate, y: lift }}>
              <RobotView stage="services" progress={step} />
            </motion.div>
            <div className="service-track" />
            {services.map(({ name }, index) => (
              <ServiceTile key={name} index={index} step={step} />
            ))}
          </div>
        </div>
      )}
      <div ref={ref} className="service-steps">
        <div className="service-rail">
          <motion.div style={{ scaleY: scrollYProgress }} />
        </div>
        {services.map(({ name }, index) => (
          <ServiceDescription index={index} key={name} step={step} />
        ))}
      </div>
    </div>
  );
}

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "center 47%"] });
  return (
    <div className="timeline" ref={ref}>
      <div className="timeline-rail" aria-hidden="true">
        <motion.div className="horizontal" style={{ scaleX: scrollYProgress }} />
        <motion.div className="vertical" style={{ scaleY: scrollYProgress }} />
      </div>
      {process.map(([title, text], i) => (
        <Reveal key={title} delay={0.09 * i}>
          <span className="milestone">0{i + 1}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </Reveal>
      ))}
    </div>
  );
}
