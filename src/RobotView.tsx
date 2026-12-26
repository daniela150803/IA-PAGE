import { useEffect, useRef } from "react";
import { type MotionValue, useInView, useReducedMotion } from "framer-motion";

export default function RobotView({
  progress,
  stage,
}: {
  progress: MotionValue<number>;
  stage: "dive" | "services" | "footer";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const visible = useInView(ref, { margin: "120px" });
  const reduced = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !visible) return;
    const controller = new AbortController();
    import("./robot")
      .then(({ mountRobot }) => {
        if (!controller.signal.aborted)
          return mountRobot(canvas, progress, stage, controller.signal, reduced ?? false);
      })
      .catch(() => canvas.classList.remove("ready"));
    return () => controller.abort();
  }, [visible, reduced, stage, progress]);
  return (
    <div className={"robot-view " + stage}>
      <canvas
        ref={ref}
        role="img"
        aria-label={
          stage === "dive"
            ? "Nexo, asistente 3D. Arrastra o usa las flechas para girar. Inicio para volver."
            : "Nexo, asistente 3D"
        }
      />
      <img
        src={`${import.meta.env.BASE_URL}robot/pose.webp`}
        alt=""
        fetchPriority={stage === "dive" ? "high" : "auto"}
      />
    </div>
  );
}
