import { useState, useRef, type ReactNode } from "react";
import { motion, MotionConfig, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUp, ChevronDown, MapPin, Menu, X, CircleCheck } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import RobotView from "./RobotView";
import Experience, { whatsapp } from "./Experience";
import { comparison, industries, plans, faq } from "./content";
import { Process, Reveal, ServiceStory } from "./ScrollStory";

const links = [
  ["Servicios", "servicios"],
  ["Casos de uso", "casos-de-uso"],
  ["Planes", "planes"],
  ["Preguntas", "preguntas"],
];
const contact = whatsapp("Hola Nexo Digital Studio, quiero cotizar una solución para mi negocio.");
const mark = "M6 33V10C6 5 11 4 14 8L30 32C33 36 38 35 38 30V7";
function Header() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress, scrollY } = useScroll();
  const glass = useTransform(scrollY, [0, 96], ["rgba(3,9,36,0)", "rgba(3,9,36,.94)"]);
  return (
    <motion.header
      style={{ backgroundColor: glass }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap flex items-center justify-between gap-3 h-full">
        <a href="#inicio" className="logo" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 44 40" width="40" fill="none" aria-hidden="true">
            <motion.path
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              d={mark}
              stroke="url(#blue)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="blue" x2="1" y2=".6">
                <stop stopColor="#7ef6ff" />
                <stop offset=".55" stopColor="#629bff" />
                <stop offset="1" stopColor="#b798ff" />
              </linearGradient>
            </defs>
          </svg>
          Nexo <span>Digital Studio</span>
        </a>
        <nav className={open ? "open" : ""} id="nav" aria-label="Navegación principal">
          {links.map(([label, id]) => (
            <a key={id} href={"#" + id} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <a
            className="btn sm:hidden!"
            href={contact}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            Cotizar por WhatsApp
          </a>
        </nav>
        <a
          href={contact}
          target="_blank"
          rel="noreferrer"
          className="btn ml-auto lg:ml-0 max-sm:hidden!"
        >
          <SiWhatsapp size={18} />
          Cotizar por WhatsApp
        </a>
        <button
          className="lg:hidden p-2"
          aria-controls="nav"
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="absolute bottom-0 h-0.5 w-full origin-left bg-blue-500"
      />
    </motion.header>
  );
}
function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="heading">
      <Reveal>
        <h2>{title}</h2>
      </Reveal>
      <Reveal delay={0.09}>
        <p>{children}</p>
      </Reveal>
    </div>
  );
}
function List({ items, negative = false }: { items: string[]; negative?: boolean }) {
  const Icon = negative ? X : CircleCheck;
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>
          <Icon size={18} className={negative ? "text-rose-300" : "text-sky-300"} />
          {item}
        </li>
      ))}
    </ul>
  );
}
function Lift({
  children,
  className = "",
  side = 1,
}: {
  children: ReactNode;
  className?: string;
  side?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 58%"] });
  const angle = useTransform(scrollYProgress, [0, 1], [side * 13, 0]);
  const rise = useTransform(scrollYProgress, [0, 1], [side ? 54 : 18, 0]);
  const tilt = useTransform(scrollYProgress, [0, 1], [9, 0]);
  const x = useTransform(scrollYProgress, [0, 1], [side * 46, 0]);
  return (
    <motion.article
      ref={ref}
      className={"box " + className}
      style={
        reduce ? {} : { transformPerspective: 1000, rotateY: angle, rotateX: tilt, x, y: rise }
      }
    >
      {children}
    </motion.article>
  );
}
function Industries() {
  const [active, setActive] = useState(0);
  const sector = industries[active];
  return (
    <section id="casos-de-uso">
      <div className="wrap">
        <Heading title="Así funciona en tu sector">
          Selecciona tu industria para ver qué automatizamos y qué resultados obtienes desde el
          primer mes.
        </Heading>
        <Reveal>
          <div
            className="flex flex-wrap gap-2 justify-center mb-7"
            role="tablist"
            aria-label="Industrias"
          >
            {industries.map(({ name }, i) => (
              <button
                role="tab"
                aria-selected={active === i}
                key={name}
                id={"tab" + i}
                aria-controls="panel"
                tabIndex={active === i ? 0 : -1}
                className="btn sector-tab"
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                    const next = (i + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
                    setActive(next);
                    document.getElementById("tab" + next)?.focus();
                  }
                }}
              >
                {active === i && (
                  <motion.span
                    className="sector-pill"
                    layoutId="selected-industry"
                    transition={{ type: "spring", stiffness: 360, damping: 35 }}
                  />
                )}
                {name}
              </button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.09}>
          <motion.div
            role="tabpanel"
            tabIndex={0}
            id="panel"
            aria-labelledby={"tab" + active}
            key={active}
            initial={{ opacity: 0.6, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="box grid gap-8 lg:grid-cols-[1.1fr_1fr_.85fr] items-center"
          >
            <div>
              <small>El problema típico</small>
              <h3>{sector.title}</h3>
              <p>{sector.text}</p>
            </div>
            <div>
              <small>Qué se automatiza</small>
              <List items={sector.items} />
            </div>
            <Reveal className="bg-blue-400/15 p-6 rounded-2xl" delay={0.16} side={1}>
              <small>Impacto esperado</small>
              <h3>{sector.impact}</h3>
              <p>{sector.result}</p>
            </Reveal>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
function Quote() {
  const [url, setUrl] = useState("");
  return (
    <section className="quote">
      <div className="wrap grid gap-10 md:grid-cols-2 items-center">
        <Reveal side={-1}>
          <h2>Lleva tu negocio a piloto automático esta semana.</h2>
          <p className="my-5">
            Cuéntanos en 30 segundos qué necesitas y te enviamos una propuesta clara directamente a
            tu WhatsApp.
          </p>
          <p className="flex items-center gap-2 text-sm!">
            <MapPin color="#84cdff" size={18} />
            Bogotá, Colombia · Servicio a toda LATAM
          </p>
        </Reveal>
        <Reveal side={1} delay={0.07}>
          <form
            className="box grid gap-5"
            onChange={() => setUrl("")}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const link = whatsapp(
                `Hola Nexo Digital Studio, soy ${data.get("name")}. Mi negocio es de ${data.get("business")} y me interesa automatizar: ${data.get("need")}.`,
              );
              setUrl(link);
              window.open(link, "_blank", "noopener,noreferrer");
            }}
          >
            <label>
              Tu nombre
              <input required pattern=".*\S.*" name="name" placeholder="Ej. Camilo Restrepo" />
            </label>
            <label>
              Tipo de negocio
              <input
                required
                pattern=".*\S.*"
                name="business"
                placeholder="Ej. Consultorio odontológico, restaurante, inmobiliaria"
              />
            </label>
            <fieldset>
              <legend>¿Qué necesitas automatizar?</legend>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {["Web", "Agente IA", "Ambos"].map((v, i) => (
                  <label key={v}>
                    <input
                      name="need"
                      type="radio"
                      defaultChecked={i === 2}
                      value={["Página Web", "Agente de IA", "Web + Agente de IA (Ambos)"][i]}
                      className="peer sr-only"
                    />
                    <span className="block rounded-full text-center py-3 cursor-pointer bg-white/10 peer-checked:bg-[#215cc9] peer-checked:text-white peer-focus-visible:outline">
                      {v}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="btn">
              <SiWhatsapp size={20} />
              Enviar por WhatsApp
            </button>
            {url && (
              <a className="underline text-sky-300" href={url} target="_blank" rel="noreferrer">
                Resumen listo. Abrir conversación en WhatsApp
              </a>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const draw = useTransform(scrollYProgress, [0, 0.78], [0.01, 1]);
  const rise = useTransform(scrollYProgress, [0, 0.75], ["60%", "0%"]);
  const x = useTransform(scrollYProgress, [0, 0.85], ["86%", "0%"]);
  const rotate = useTransform(scrollYProgress, [0, 0.63, 1], [24, -5, 4]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.6, 1]);
  return (
    <footer ref={ref}>
      <div className="wrap signoff">
        <div className="signature" aria-hidden="true">
          <svg viewBox="0 0 44 40" fill="none">
            <motion.path
              d={mark}
              stroke="url(#blue)"
              strokeWidth="10"
              strokeLinecap="round"
              style={{ pathLength: reduced ? 1 : draw }}
            />
          </svg>
          <motion.span style={reduced ? {} : { y: rise }}>Nexo</motion.span>
          <motion.div className="signoff-bot" style={reduced ? {} : { x, rotate, scale }}>
            <RobotView stage="footer" progress={scrollYProgress} />
          </motion.div>
        </div>
        <a href="#inicio" className="return-link" aria-label="Volver al inicio">
          <ArrowUp />
        </a>
      </div>
      <Reveal className="wrap footer-links flex gap-5 flex-wrap text-sm py-10 pb-24 text-blue-50">
        <span className="mr-auto">
          © 2026 Nexo Digital Studio · Bogotá, Colombia (servicio remoto a toda Colombia y LATAM)
        </span>
        <a href="mailto:hola@tumarca.co">hola@tumarca.co</a>
        <a href={contact} target="_blank" rel="noreferrer">
          WhatsApp directo
        </a>
      </Reveal>
    </footer>
  );
}
export default function App() {
  const services = useRef<HTMLElement>(null);
  const plansSection = useRef<HTMLElement>(null);
  const questions = useRef<HTMLDivElement>(null);
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main>
        <Experience landmarks={{ services, plans: plansSection, questions }} />
        <section className="soft">
          <div className="wrap">
            <Heading title="Deja de perder ventas por responder tarde.">
              Cuando un cliente escribe por WhatsApp o entra a tu web, decide en minutos si compra
              contigo o busca otra opción.
            </Heading>
            <div className="grid gap-5 md:grid-cols-2">
              {comparison.map((items, i) => (
                <Lift key={i} side={i ? -1 : 1} className={i ? "border-blue-300!" : ""}>
                  <small className={i ? "text-emerald-300!" : "text-rose-300!"}>
                    {i ? "Ventas en piloto automático" : "Fuga de clientes"}
                  </small>
                  <h3>{i ? "Con tu sistema instalado" : "Sin automatización"}</h3>
                  <List negative={!i} items={items} />
                </Lift>
              ))}
            </div>
          </div>
        </section>
        <section ref={services} id="servicios">
          <div className="wrap">
            <Heading title="Todo lo que tu negocio necesita para captar y atender mejor.">
              Soluciones diseñadas para vender más y quitarte trabajo manual repetitivo desde la
              primera semana.
            </Heading>
            <ServiceStory />
          </div>
        </section>
        <Industries />
        <section ref={plansSection} id="planes">
          <div className="wrap">
            <Heading title="Inversión clara, sin letra pequeña.">
              Precios transparentes en pesos colombianos (COP). Elige el punto de partida ideal para
              tu negocio.
            </Heading>
            <div className="grid gap-5 lg:grid-cols-3">
              {plans.map(({ name, price, detail, items, cta }, i) => (
                <Lift
                  key={name}
                  side={1 - i}
                  className={
                    "relative flex flex-col " + (i === 1 ? "border-2! border-blue-500!" : "")
                  }
                >
                  {i === 1 && (
                    <span className="absolute -top-4 bg-[#2760da] text-white rounded-full text-sm py-1 px-4">
                      Más elegido
                    </span>
                  )}
                  <h3>{name}</h3>
                  <div className="text-xl font-semibold tracking-tight my-2">
                    {price ? `Desde ${price} COP` : "A cotizar"}
                  </div>
                  <p className="text-sm!">{detail}</p>
                  <List items={items} />
                  <a
                    className={"btn mt-auto " + (i === 1 ? "" : "light")}
                    href={whatsapp(
                      `Hola, me interesa ${name}${price ? ` (desde ${price} COP)` : ""}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {cta}
                  </a>
                </Lift>
              ))}
            </div>
          </div>
        </section>
        <section className="soft">
          <div className="wrap">
            <Heading title="Un proceso simple de principio a fin.">
              Sin reuniones interminables ni entregas de meses. En una semana tienes tu sistema
              operando.
            </Heading>
            <Process />
            <div ref={questions} id="preguntas" className="grid gap-9 lg:grid-cols-[1fr_2fr] pt-24">
              <Reveal side={-1}>
                <h2>Preguntas frecuentes</h2>
                <p className="mt-4">
                  Resolvemos las dudas más comunes antes de empezar tu proyecto.
                </p>
              </Reveal>
              <Reveal className="box divide-y divide-white/15 py-1!">
                {faq.map(([q, a], i) => (
                  <Reveal key={q} delay={0.06 * i}>
                    <details open={i === 0} className="group">
                      <summary className="flex justify-between gap-4 items-center cursor-pointer py-6 font-semibold">
                        {q}
                        <ChevronDown
                          className="group-open:rotate-180 shrink-0 transition-transform"
                          size={20}
                        />
                      </summary>
                      <p className="pb-6">{a}</p>
                    </details>
                  </Reveal>
                ))}
              </Reveal>
            </div>
          </div>
        </section>
        <Quote />
      </main>
      <Footer />
      <a
        className="wa"
        aria-label="Escribir por WhatsApp"
        href={whatsapp("Hola Nexo Digital Studio, quiero hablar sobre un proyecto.")}
        target="_blank"
        rel="noreferrer"
      >
        <SiWhatsapp />
      </a>
    </MotionConfig>
  );
}
