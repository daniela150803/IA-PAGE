import {
  Group,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  TubeGeometry,
  WebGLRenderer,
  CatmullRomCurve3,
  Vector3,
  type Texture,
  type BufferGeometry,
} from "three";
import type { MotionValue } from "framer-motion";

export const finishes = ["porcelain", "cobalt", "alloy", "onyx"] as const;
type Finish = (typeof finishes)[number];
type Point = [number, number, number];

// The studio reflections are sampled in view space, so the highlights slide over
// each moving part without real-time environment lighting or a postprocessing pass.
function enamel(surface: Texture, mode?: "VISOR" | "HULL") {
  return new ShaderMaterial({
    uniforms: { surface: { value: surface }, blink: { value: 0 } },
    defines: mode ? { [mode]: 1 } : {},
    vertexShader: `
      varying vec3 orientation;
      varying vec3 local;
      void main(){
        orientation = normalMatrix * normal;
        local = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `
      varying vec3 orientation;
      varying vec3 local;
      uniform sampler2D surface;
      uniform float blink;
      void main(){
        vec2 uv = normalize(orientation).xy * .499 + .5;
        vec3 rgb = texture2D(surface,uv).rgb;
        #ifdef HULL
          float occlusion=smoothstep(.33,1.,local.y);
          rgb*=mix(vec3(1.),vec3(.28,.36,.61),occlusion);
        #endif
        #ifdef VISOR
          vec2 p = vec2(abs(local.x), local.y);
          float eye = length(vec2(p.x - .415, max(0.,abs(p.y-.03)-.123*(1.-blink)) * (1.+blink*6.)))-.084;
          vec2 arc = vec2(min(p.x,.145),-.228+.060*pow(min(p.x/.145,1.),2.));
          float smile = length(p-arc)-.023;
          float d=min(eye,smile);
          float glow=exp(-max(d,0.)*14.);
          rgb += vec3(0.,.48,.89)*glow;
          rgb = mix(rgb,vec3(.33,1.,1.),1.-smoothstep(-.012,.006,d));
        #endif
        gl_FragColor=vec4(rgb,1.);
      }`,
  });
}

// Project a sphere onto a superellipsoid for a seamless, continuously rounded shell.
function shell(power: number, detail = 48) {
  const geo = new SphereGeometry(1, detail, detail / 2);
  const { position, normal } = geo.attributes;
  const v = new Vector3();
  const gradient = (n: number) => Math.sign(n) * Math.abs(n) ** (power - 1);
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = v.fromBufferAttribute(position, i);
    const r = (Math.abs(x) ** power + Math.abs(y) ** power + Math.abs(z) ** power) ** (-1 / power);
    position.setXYZ(i, x * r, y * r, z * r);
    v.set(gradient(x), gradient(y), gradient(z)).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  return geo;
}

export function createRobot(textures: Record<Finish, Texture>) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-2.44, 2.44, 2.44, -2.44, 0.1, 40);
  camera.position.z = 10;
  const visor = enamel(textures.onyx, "VISOR");
  const materials = {
    porcelain: enamel(textures.porcelain),
    cobalt: enamel(textures.cobalt),
    onyx: enamel(textures.onyx),
    alloy: enamel(textures.alloy),
    hull: enamel(textures.porcelain, "HULL"),
    visor,
  };
  const sphere = shell(2),
    cushion = shell(2.96, 100),
    pill = shell(2.5);
  function joint(parent: Group | Scene, at: Point) {
    const pivot = new Group();
    pivot.position.set(...at);
    parent.add(pivot);
    return pivot;
  }
  function part(
    parent: Group,
    geometry: BufferGeometry,
    finish: keyof typeof materials,
    at: Point,
    size: Point,
  ) {
    const mesh = new Mesh(geometry, materials[finish]);
    mesh.position.set(...at);
    mesh.scale.set(...size);
    parent.add(mesh);
    return mesh;
  }
  const robot = joint(scene, [0, 0, 0]);
  const head = joint(robot, [0, 0.73, 0]);
  part(head, cushion, "porcelain", [0, 0, 0], [1.49, 1.067, 1.03]);
  part(head, cushion, "alloy", [0, -0.015, 0.531], [1.302, 0.855, 0.635]);
  part(head, cushion, "visor", [0, -0.015, 0.59], [1.257, 0.812, 0.681]);
  for (const s of [-1, 1]) {
    part(head, sphere, "onyx", [1.455 * s, -0.07, 0], [0.18, 0.528, 0.53]);
    part(head, pill, "cobalt", [1.53 * s, -0.07, 0], [0.206, 0.497, 0.51]);
    part(head, sphere, "alloy", [1.7 * s, -0.07, 0], [0.077, 0.34, 0.349]);
    part(head, sphere, "porcelain", [1.715 * s, -0.07, 0], [0.084, 0.286, 0.294]);
    part(head, sphere, "cobalt", [1.792 * s, -0.07, 0], [0.035, 0.156, 0.158]);
  }
  // Speaker grille and rear cover revealed during the dive.
  for (const i of [-1, 0, 1]) {
    part(head, pill, "alloy", [i * 0.163, -0.19, -1.023], [0.034, i === 0 ? 0.166 : 0.101, 0.022]);
  }
  const body = joint(robot, [0, -1.015, -0.075]);
  part(body, sphere, "onyx", [0, 0.718, 0], [0.494, 0.27, 0.488]);
  part(body, pill, "cobalt", [0, 0.592, 0], [0.583, 0.164, 0.535]);
  const hull = shell(2.25, 64);
  const pos = hull.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const taper = 1 + 0.28 * pos.getY(i);
    pos.setXYZ(i, pos.getX(i) * taper, pos.getY(i), pos.getZ(i) * taper);
  }
  hull.computeVertexNormals();
  part(body, hull, "hull", [0, -0.03, 0], [0.724, 0.802, 0.649]);
  part(body, sphere, "cobalt", [0, -0.679, 0], [0.44, 0.24, 0.417]);
  part(body, pill, "alloy", [0, 0.008, -0.579], [0.43, 0.46, 0.18]);
  part(body, pill, "cobalt", [0, 0.008, -0.622], [0.379, 0.411, 0.15]);
  for (const i of [-1, 0, 1])
    part(body, pill, "porcelain", [0, 0.12 * i, -0.766], [0.196, 0.023, 0.03]);
  const logo = new CatmullRomCurve3(
    [
      [-0.147, -0.072],
      [-0.147, 0.15],
      [-0.126, 0.184],
      [0, 0.058],
      [0.126, -0.074],
      [0.147, -0.042],
      [0.147, 0.18],
    ].map(([x, y]) => new Vector3(x, y, 0.65 + 0.09 * y)),
  );
  const monogram = new TubeGeometry(logo, 48, 0.043, 12, false);
  part(body, monogram, "cobalt", [0, 0, 0], [1, 1, 1]);
  for (const end of [0, 1])
    part(body, sphere, "cobalt", logo.getPoint(end).toArray(), [0.043, 0.043, 0.043]);

  const left = joint(body, [-0.712, 0.32, 0]);
  const right = joint(body, [0.712, 0.32, 0]);
  for (const arm of [left, right]) {
    part(arm, sphere, "alloy", [0, 0, 0], [0.23, 0.238, 0.245]);
    part(arm, pill, "cobalt", [0, -0.131, 0], [0.231, 0.257, 0.236]);
    part(arm, sphere, "porcelain", [0, -0.518, 0], [0.252, 0.508, 0.255]);
  }
  const wrist = joint(right, [0, -0.942, 0]);
  part(wrist, sphere, "cobalt", [0, -0.01, 0], [0.16, 0.146, 0.16]);
  part(wrist, pill, "porcelain", [0, -0.289, 0.008], [0.285, 0.289, 0.162]);
  for (const i of [-1, 0, 1]) {
    const finger = part(
      wrist,
      pill,
      "porcelain",
      [i * 0.202, i === 0 ? -0.631 : -0.571, 0],
      [0.105, 0.236, 0.113],
    );
    finger.rotation.z = 0.23 * i;
  }
  part(wrist, sphere, "porcelain", [0.241, -0.265, 0.136], [0.119, 0.211, 0.117]).rotation.z = 0.68;

  function pose(
    time: number,
    turn: number,
    nod: number,
    roll: number,
    wave: number,
    blink: number,
  ) {
    // Keep the raised hand inside the frame on both halves of a rotation.
    robot.position.x = -0.16 * Math.cos(turn);
    robot.rotation.set(0.035 + nod * 0.36, turn, roll, "YXZ");
    head.rotation.set(
      nod + 0.03,
      Math.sin(turn) * 0.27,
      0.105 + Math.sin(time * 0.97) * 0.023,
      "YXZ",
    );
    left.rotation.z = -0.71 + Math.cos(time * 1.45) * 0.07;
    left.rotation.x = -0.15;
    right.rotation.z = 1.34 + 0.1 * wave;
    right.rotation.x = -0.28;
    wrist.rotation.z = 1.29 + wave * 0.29 + Math.sin(time * 2) * 0.066;
    visor.uniforms.blink.value = blink;
  }
  function dispose() {
    for (const geo of [sphere, cushion, pill, hull, monogram]) geo.dispose();
    Object.values(materials).forEach((m) => m.dispose());
  }
  return { scene, camera, pose, dispose };
}

// Each visible stage gets the same rig, but a different scroll choreography.
export async function mountRobot(
  canvas: HTMLCanvasElement,
  progress: MotionValue<number>,
  stage: "dive" | "services" | "footer",
  signal: AbortSignal,
  reducedMotion = false,
) {
  const loader = new TextureLoader();
  const maps = await Promise.all(
    finishes.map(async (name) => [
      name,
      await loader.loadAsync(`${import.meta.env.BASE_URL}robot/${name}.png`),
    ] as const),
  );
  if (signal.aborted) return;
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const model = createRobot(Object.fromEntries(maps) as Record<Finish, Texture>);
  const resize = new ResizeObserver(([entry]) => {
    const side = Math.min(1200, Math.round(entry.contentRect.width * window.devicePixelRatio));
    if (side > 0) {
      renderer.setSize(side, side, false);
      if (reducedMotion) frame(performance.now());
    }
  });
  resize.observe(canvas);
  let gazeX = 0,
    gazeY = 0,
    last = 0,
    yaw = 0,
    pitch = 0,
    drag = 0,
    start = 0;
  const interactive = stage === "dive" && !reducedMotion;
  if (interactive) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "mouse") {
          gazeX = (e.clientX / innerWidth - 0.5) * 0.49;
          gazeY = (e.clientY / innerHeight - 0.5) * 0.36;
        }
        if (canvas.hasPointerCapture(e.pointerId))
          drag = ((e.clientX - start) * Math.PI * 2) / canvas.clientWidth;
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        canvas.setPointerCapture(e.pointerId);
        start = e.clientX;
      },
      { signal },
    );
    canvas.addEventListener(
      "lostpointercapture",
      () => {
        drag = 0;
      },
      { signal },
    );
    canvas.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          drag += e.key === "ArrowLeft" ? -0.45 : 0.45;
        }
        if (e.key === "Escape" || e.key === "Home") drag = 0;
      },
      { signal },
    );
    canvas.addEventListener(
      "blur",
      () => {
        drag = 0;
      },
      { signal },
    );
    canvas.tabIndex = 0;
  }
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now * 0.001;
    const p = progress.get();
    let turn = -0.32;
    if (stage === "dive") {
      const dive = Math.max(0, Math.min(1, (p - 0.27) / 0.52));
      turn += 0.62 * p - 2 * Math.PI * dive * dive * (3 - 2 * dive);
    } else if (stage === "services") turn = 0.31 * Math.cos(Math.PI * p);
    else turn += 0.63 * (1 - p);
    yaw += (drag + gazeX - yaw) * (1 - Math.exp(-dt * 10));
    pitch += (gazeY - pitch) * (1 - Math.exp(-dt * 7));
    const wave = Math.sin(t * 5.4) * Math.pow(0.5 + 0.5 * Math.cos(t * 1.15), 3);
    const blink = Math.max(0, 1 - Math.abs((t % 4.35) - 3.3) * 9);
    model.pose(
      t,
      turn + yaw + 0.044 * Math.sin(t * 0.91),
      pitch - 0.05 + 0.04 * Math.sin(t * 1.26),
      0.068 + 0.035 * Math.sin(t),
      wave,
      blink,
    );
    renderer.render(model.scene, model.camera);
  }
  const pause = () => {
    canvas.classList.remove("ready");
    renderer.setAnimationLoop(null);
  };
  const play = () => {
    frame(performance.now());
    canvas.classList.add("ready");
    if (!reducedMotion) renderer.setAnimationLoop(frame);
  };
  canvas.addEventListener("webglcontextlost", pause, { signal });
  canvas.addEventListener("webglcontextrestored", play, { signal });
  signal.addEventListener("abort", () => {
    pause();
    canvas.removeAttribute("tabindex");
    resize.disconnect();
    model.dispose();
    maps.forEach(([, tex]) => tex.dispose());
    renderer.dispose();
  });
  play();
}
