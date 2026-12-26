import { useEffect, useRef, useState } from "react";
import RobotView from "./RobotView";
import TechWorld, { type Landmarks } from "./TechWorld";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  easeInOut,
  type MotionValue,
} from "framer-motion";
import {
  CodeXml,
  MessageSquareMore,
  CalendarCheck2,
  ArrowDown,
  ArrowRight,
  AudioLines,
  CalendarCheck,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import {
  SiWhatsapp,
  SiGooglecalendar,
  SiGooglemaps,
  SiGooglesheets,
  SiGmail,
} from "react-icons/si";

export const whatsapp = (message: string) =>
  `https://wa.me/573001234567?text=${encodeURIComponent(message)}`;
const answers = [
  [
    "¿Qué precios manejan?",
    "Tenemos planes desde $650.000 COP para página web profesional y desde $1.100.000 COP con Agente de IA 24/7 y agendamiento automático incluido.",
  ],
  [
    "Quiero agendar una cita mañana",
    "¡Perfecto! Tengo disponibilidad mañana a las 10:00 a.m. en Bogotá o virtual. Así quedaría tu reserva:",
  ],
  [
    "¿Cuál es su horario?",
    "Nuestro equipo atiende de lunes a viernes de 8:00 a.m. a 6:00 p.m. y sábados de 9:00 a.m. a 1:00 p.m. Este asistente responde y agenda las 24 horas.",
  ],
];
function Chat() {
  const [history, setHistory] = useState<number[]>([]);
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
    if (typing) {
      const timer = setTimeout(() => setTyping(false), 600);
      return () => clearTimeout(timer);
    }
  }, [typing, history]);
  return (
    <div className="chat box">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5">
        <img src={`${import.meta.env.BASE_URL}robot/pose.webp`} alt="" width="46" />
        <div>
          <h3 className="text-lg!">Prueba el Agente IA en vivo</h3>
          <p className="text-xs! mt-1">
            <span className="dot" /> Asistente de Clínica Dental · En línea
          </p>
        </div>
        <button
          aria-label="Reiniciar demo"
          className="ml-auto p-2 hover:text-blue-600"
          onClick={() => {
            setHistory([]);
            setTyping(false);
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>
      <div className="chatlog" role="log" ref={log}>
        <div className="bubble">
          ¡Hola! Soy el asistente de tu negocio. Toca cualquiera de las preguntas de abajo para ver
          cómo atiendo y agendo clientes en segundos.
        </div>
        {history.map((i, j) => (
          <div key={j}>
            <div className="bubble mine">{answers[i][0]}</div>
            {typing && j === history.length - 1 ? (
              <div className="bubble animate-pulse">Escribiendo respuesta…</div>
            ) : (
              <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bubble">
                {answers[i][1]}
                {i === 1 && (
                  <div className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                    <CalendarCheck className="inline mr-1" size={16} /> Google Calendar · Cita de
                    ejemplo
                    <br />
                    Mañana · 10:00 a.m. · Diagnóstico de 15 min
                  </div>
                )}
              </motion.div>
            )}
          </div>
        ))}
      </div>
      <div className="p-5">
        <p className="text-xs! mb-3">Preguntas rápidas para probar · Demo 24/7</p>
        <div className="flex flex-wrap gap-2">
          {answers.map(([q], i) => (
            <button
              className="tag"
              key={q}
              disabled={typing}
              onClick={() => {
                setHistory([...history, i]);
                setTyping(true);
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
function Module({ index, flight }: { index: number; flight: MotionValue<number> }) {
  const Icon = [CodeXml, MessageSquareMore, CalendarCheck2][index];
  const rotateY = useTransform(
    flight,
    [0, 0.39],
    [index === 1 ? -23 : 24, index === 1 ? 110 : -96],
  );
  const x = useTransform(flight, [0, 0.38], ["0%", index === 1 ? "290%" : "-250%"]);
  const y = useTransform(flight, [0, 0.38], ["0%", index === 2 ? "145%" : "-143%"]);
  const scale = useTransform(flight, [0, 0.38], [1, 1.92]);
  const opacity = useTransform(flight, [0.09, 0.31], [1, 0]);
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={"module module-" + index}
      style={reduced ? {} : { transformPerspective: 650, rotateY, x, y, scale, opacity }}
    >
      <div>
        <Icon strokeWidth={1.8} />
      </div>
    </motion.div>
  );
}

function Projector({ flight }: { flight: MotionValue<number> }) {
  const reduced = useReducedMotion();
  const opacity = useTransform(flight, [0, 0.24], [1, 0]);
  const y = useTransform(flight, [0, 0.26], ["0%", "118%"]);
  const scale = useTransform(flight, [0, 0.26], [1, 1.36]);
  return (
    <div aria-hidden="true" className="hologram">
      <motion.div className="dock" style={reduced ? {} : { opacity, scale, y }}>
        <svg viewBox="0 0 440 440" fill="none" preserveAspectRatio="none">
          <circle cx="220" cy="220" r="216" stroke="#669eff" strokeWidth="2" />
          <circle
            cx="220"
            cy="220"
            r="191"
            stroke="#659bfa"
            strokeWidth="24"
            strokeDasharray="2 8"
          />
          <circle cx="220" cy="220" r="169" stroke="#c8fbff" strokeWidth="4" />
          <circle cx="220" cy="220" r="144" stroke="#307cff" strokeWidth="8" />
          <circle cx="220" cy="220" r="110" stroke="#71dfff" strokeWidth="3" />
          <g className="rotor">
            <circle
              cx="220"
              cy="220"
              r="205"
              stroke="#bcfaff"
              strokeWidth="9"
              strokeDasharray="134 170 8 10"
            />
            <circle
              cx="220"
              cy="220"
              r="131"
              stroke="#79d9ff"
              strokeWidth="14"
              strokeDasharray="172 34"
            />
          </g>
        </svg>
      </motion.div>
      {[0, 1, 2].map((index) => (
        <Module key={index} index={index} flight={flight} />
      ))}
    </div>
  );
}

export default function Experience({ landmarks }: { landmarks: Landmarks }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: root, offset: ["start start", "end end"] });
  const x = useTransform(
    p,
    [0, 0.12, 0.46, 0.55, 0.86, 1],
    ["0%", "1%", "-50%", "-50%", "-102%", "-100%"],
    { ease: easeInOut },
  );
  const y = useTransform(p, [0, 0.19, 0.47, 0.61, 0.84, 1], ["-3%", "-6%", "0%", "0%", "6%", "4%"]);
  const scale = useTransform(p, [0, 0.15, 0.48, 0.86, 1], [1, 1.035, 0.37, 0.96, 0.91], {
    ease: easeInOut,
  });
  const rotate = useTransform(p, [0, 0.15, 0.4, 0.56, 0.82, 1], [0, 5, 24, 0, -13, -8]);
  const linkOpacity = useTransform(p, [0.2, 0.32], [1, 0]);
  const linkVisibility = useTransform(p, (value) =>
    value < 0.32 ? ("visible" as const) : ("hidden" as const),
  );
  const panelTilt = useTransform(p, [0.46, 0.94], [22, 0]);
  const panelScale = useTransform(p, [0.46, 0.94], [0.71, 1]);
  const panelY = useTransform(p, [0.46, 0.94], [90, 0]);
  return (
    <>
      <TechWorld flight={p} landmarks={landmarks} />
      <div ref={root} id="inicio" className="experience">
        <div className="wrap scene-anchor">
          <motion.div className="scene" style={reduced ? {} : { x, y }}>
            <motion.div className="stage" style={reduced ? {} : { scale, rotate }}>
              <Projector flight={p} />
              <RobotView stage="dive" progress={p} />
            </motion.div>
            <motion.div
              className="hero-space"
              style={reduced ? {} : { opacity: linkOpacity, visibility: linkVisibility }}
            >
              <a className="demo-link" href="#demo">
                <AudioLines size={21} /> Prueba el Agente IA en vivo <ArrowDown size={16} />
              </a>
            </motion.div>
          </motion.div>
        </div>
        <div className="wrap hero">
          <div className="hero-copy">
            <div className="badge">
              <span className="dot" />
              Ingeniería aplicada a negocios <span>·</span> Bogotá, Colombia
            </div>
            <h1>
              Webs modernas y<br />
              <em>Agentes de IA</em> que
              <br />
              atienden y agendan
              <br />
              por ti <em>24/7.</em>
            </h1>
            <p>
              Convertimos tu página web y tu WhatsApp en un sistema automático que responde clientes
              al instante, agenda citas y organiza tus ventas sin que tengas que estar pegado al
              celular.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <a
                className="btn"
                href={whatsapp("Hola, quiero solicitar un diagnóstico gratis para mi negocio.")}
                target="_blank"
                rel="noreferrer"
              >
                Solicitar diagnóstico gratis <ArrowRight size={19} />
              </a>
              <a className="btn light" href="#planes">
                Ver planes <ChevronDown size={17} />
              </a>
            </div>
          </div>
        </div>
        <div id="demo" className="wrap demo">
          <motion.div
            className="chat-window"
            style={
              reduced
                ? {}
                : { transformPerspective: 1100, rotateY: panelTilt, scale: panelScale, y: panelY }
            }
          >
            <Chat />
          </motion.div>
        </div>
      </div>
      <div className="logos">
        <div className="wrap">
          <span>Integraciones</span>
          <b>
            <SiWhatsapp /> WhatsApp
          </b>
          <b>
            <SiGooglecalendar /> Google Calendar
          </b>
          <b>
            <SiGooglesheets /> Google Sheets
          </b>
          <b>
            <SiGooglemaps /> Google Maps
          </b>
          <b>
            <SiGmail /> Gmail
          </b>
        </div>
      </div>
    </>
  );
}
