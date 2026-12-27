import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { anchors, model, V } from "./models";
export type SceneProps = {
  type: string;
  focus: string;
  select: (id: string) => void;
  labels: boolean;
  hidden: string[];
  isolate: boolean;
  simple: boolean;
  slice: boolean;
  transparent: boolean;
  explode: boolean;
  zoom: number;
  turn: number;
  reset: number;
  quality: string;
  motion: boolean;
  step: number;
  fraction: number;
  playing: boolean;
};
export default function Scene(props: SceneProps) {
  const latest = useRef(props);
  latest.current = props;
  const box = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const {
    type,
    simple,
    slice,
    transparent,
    quality,
    labels,
    hidden,
    isolate,
    focus,
  } = props;
  useEffect(() => {
    if (!box.current) return;
    const parent = box.current;
    let renderer: T.WebGLRenderer;
    if (quality === "2D") {
      setFallback(true);
      return;
    }
    const level =
      quality === "Auto"
        ? innerWidth < 700 || navigator.hardwareConcurrency < 4
          ? 2
          : 3
        : ["", "Low", "Medium", "High"].indexOf(quality);
    try {
      renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: level > 1,
        powerPreference: "low-power",
        preserveDrawingBuffer: true,
      });
    } catch {
      setFallback(true);
      return;
    }
    setFallback(false);
    const software = /swiftshader|llvmpipe/i.test(
      String(
        renderer
          .getContext()
          .getParameter(
            renderer.getContext().getExtension("WEBGL_debug_renderer_info")
              ?.UNMASKED_RENDERER_WEBGL || renderer.getContext().RENDERER,
          ),
      ),
    );
    const el = renderer.domElement;
    parent.prepend(el);
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(32, 1, 0.05, 85);
    const { root, parts, anims } = model(
        type,
        level,
        simple,
        slice,
        transparent,
      ),
      group = new T.Group();
    group.add(root);
    scene.add(group);
    scene.add(new T.HemisphereLight(0xf9fdff, 0x405bb9, 0.82));
    for (const [c, x, y, z, p] of [
      [0xffe3d5, -4, 6, 4, 1.98],
      [0xa0eaff, 4, 1, 3, 1.17],
      [0x62ceff, -3, -2, -2, 2.6],
      [0x8285ff, 0, 3, -3, 2.6],
    ]) {
      const light = new T.DirectionalLight(c, p);
      light.position.set(x, y, z);
      scene.add(light);
    }
    let w = 0,
      h = 0,
      dist = 12,
      tx = 0,
      ty = 0,
      dragX = 0,
      dragY = 0,
      down = false,
      moved = false,
      zoom = 1,
      prior = latest.current.reset,
      af = 0,
      last = 0,
      time = 0,
      changed = true,
      pixelRatio = Math.min(devicePixelRatio, [0, 1, 1.45, 2][level]),
      start = 0,
      frames = 0;
    let pointer = new T.Vector2(),
      ray = new T.Raycaster();
    let pointers = new Map<number, [number, number]>(),
      gap = 0;
    const pinch = () => {
      let [a, b] = [...pointers.values()];
      return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
    };
    function resize() {
      w = parent.clientWidth || 1;
      h = parent.clientHeight || 1;
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(w, h);
      const height = Math.max(6.26, (w < 520 ? 7.45 : 8.5) / cam.aspect);
      dist = 0.5 + height / (2 * Math.tan((16 * Math.PI) / 180));
      changed = true;
    }
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();
    cam.position.z = dist;
    function hit(e: PointerEvent) {
      const r = el.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / w) * 2 - 1,
        (-(e.clientY - r.top) / h) * 2 + 1,
      );
      ray.setFromCamera(pointer, cam);
      const hits = ray.intersectObjects(
        Object.values(parts).filter((g) => g.visible),
        true,
      );
      return (
        hits.find(
          (o) =>
            o.object.parent?.name !== "mem" && o.object.parent?.name !== "skel",
        ) || hits[0]
      )?.object.parent?.name;
    }
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      down = true;
      moved = false;
      dragX = e.clientX;
      dragY = e.clientY;
      pointers.set(e.pointerId, [dragX, dragY]);
      gap = pinch();
    };
    el.onpointermove = (e) => {
      if (!down) return;
      let dx = e.clientX - dragX,
        dy = e.clientY - dragY;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      const d = pinch();
      if (d && gap) {
        zoom = Math.max(0.5, Math.min(7, (zoom * d) / gap));
        moved = true;
      } else if (Math.abs(dx) + Math.abs(dy) > 2 || moved) {
        tx += dx * 0.009;
        ty += dy * 0.009;
        moved = true;
      }
      gap = d;
      dragX = e.clientX;
      dragY = e.clientY;
      changed = true;
    };
    el.onpointerup = (e) => {
      pointers.delete(e.pointerId);
      gap = 0;
      down = false;
      if (!moved) {
        const id = hit(e);
        if (id) latest.current.select(id);
      }
    };
    el.onpointercancel = () => {
      down = false;
      pointers.clear();
    };
    el.onwheel = (e) => {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(8, zoom * Math.exp(-e.deltaY * 0.001)));
      changed = true;
    };
    el.addEventListener("webglcontextlost", () => setFallback(true));
    const target = V();
    let lastP: SceneProps | undefined;
    function frame(now: number) {
      af = requestAnimationFrame(frame);
      const p = latest.current;
      if (prior !== p.reset) {
        prior = p.reset;
        tx = ty = 0;
        zoom = 1;
        changed = true;
      }
      if (!changed && lastP === p && (!p.motion || software || now - last < 54))
        return;
      if (document.hidden) return;
      if (now - last < (software ? 180 : 24) && !changed) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (p.motion) time += dt;
      if (frames++ === 0) start = now;
      if (
        frames === 25 &&
        quality === "Auto" &&
        now - start > 2800 &&
        pixelRatio > 1
      ) {
        pixelRatio = 1;
        resize();
      }
      const damp = p.motion && !software ? Math.min(1, dt * 9) : 1;
      const dampen = (v: number, t: number) =>
        Math.abs(t - v) < 0.001 ? t : v + (t - v) * damp;
      const aimX = ty,
        aimY = tx + p.turn;
      group.rotation.y = dampen(group.rotation.y, aimY);
      group.rotation.x = dampen(group.rotation.x, aimX);
      root.position.set(0, 0, 0);
      for (let [id, g] of Object.entries(parts)) {
        g.visible = !p.hidden.includes(id) && (!p.isolate || p.focus === id);
        if (type === "cell") {
          const f = p.explode ? 1.52 : 0;
          g.position.lerp(g.userData.center.clone().multiplyScalar(f), damp);
          if (id === "mem" && p.explode) g.visible = false;
          if (p.focus === id && id !== "mem" && id !== "skel") {
            g.traverse((m) => {
              if (m instanceof T.Mesh && m.material.emissive)
                m.material.emissive
                  .copy(m.material.color)
                  .multiplyScalar(0.39 + Math.sin(3 * time) * 0.09);
            });
          } else
            g.traverse((m) => {
              if (m instanceof T.Mesh && m.material.emissive)
                m.material.emissive.copy(m.material.color).multiplyScalar(0.12);
            });
        }
      }
      for (let a of anims) a(p.step, p.fraction, time);
      const focused = type === "cell" && anchors[p.focus] && parts[p.focus];
      const v =
        focused && !["mem", "skel"].includes(p.focus)
          ? V(
              ...(anchors[p.focus].slice(0, 3) as [number, number, number]),
            ).add(focused.position)
          : V();
      target.lerp(v, damp);
      root.position.copy(target).multiplyScalar(-1);
      const aimZ =
        dist /
        ((p.explode ? 0.65 : 1) *
          (focused && p.focus !== "mem" ? (p.isolate ? 2.32 : 1.56) : 1) *
          zoom *
          p.zoom);
      cam.position.z = dampen(cam.position.z, aimZ);
      changed =
        Math.abs(cam.position.z - aimZ) +
          Math.abs(group.rotation.x - aimX) +
          Math.abs(group.rotation.y - aimY) +
          v.distanceTo(target) >
        0.001;
      lastP = p;
      renderer.render(scene, cam);
      parent.querySelectorAll<HTMLElement>("[data-anchor]").forEach((tag) => {
        const id = tag.dataset.anchor!,
          info = anchors[id],
          v = V(info[0], info[1], info[2]);
        parts[id].localToWorld(v);
        v.project(cam);
        const x = ((1 + v.x) * w) / 2,
          y = ((1 - v.y) * h) / 2;
        const small = w < 530,
          a = Math.min(w / 8.5, h / 6.26);
        const x1 = Math.min(
          w - tag.offsetWidth / 2 - 6,
          Math.max(
            tag.offsetWidth / 2 + 6,
            w * 0.5 + info[5] * (small ? w * 0.44 : a * 3.92),
          ),
        );
        const y1 = Math.max(
          19,
          Math.min(
            h - 21,
            h * 0.5 - info[6] * (small ? Math.min(w * 0.58, h / 2) : a * 2.7),
          ),
        );
        tag.style.left = x1 + "px";
        tag.style.top = y1 + "px";
        const line = tag.querySelector("i")!,
          len = Math.hypot(y - y1, x - x1);
        line.style.width = len + "px";
        line.style.transform = "rotate(" + Math.atan2(y - y1, x - x1) + "rad)";
        tag.style.visibility =
          Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1 || v.z > 1
            ? "hidden"
            : "visible";
      });
    }
    af = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(af);
      ro.disconnect();
      el.remove();
      root.traverse((m) => {
        if (m instanceof T.Mesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [type, quality, simple, slice, transparent]);
  const ids = Object.keys(anchors).filter(
    (id, i) =>
      !hidden.includes(id) &&
      (focus ? id === focus : i < 6) &&
      !(props.explode && id === "mem"),
  );
  return (
    <div className="scene" ref={box} aria-label={type + " interactive model"}>
      {fallback && (
        <div
          className="still"
          style={{ transform: "scale(" + props.zoom + ")" }}
        >
          <img src={"/" + type + ".webp"} alt={type + " overview"} />
          <small>2D reference</small>
        </div>
      )}
      {type === "cell" &&
        labels &&
        ids.map((id) => {
          let a = anchors[id];
          return (
            <button
              key={id}
              className={"callout " + (id === focus ? "lit" : "")}
              data-anchor={id}
              style={
                {
                  "--ink": a[4],
                  ...(fallback
                    ? { left: 50 + a[5] * 35 + "%", top: 50 - a[6] * 41 + "%" }
                    : {}),
                } as React.CSSProperties
              }
              onClick={() => props.select(id)}
            >
              {!fallback && <i />}
              <span>{a[3]}</span>
            </button>
          );
        })}
      {labels && type === "dna" && (
        <div className="inside bases">
          {["A", "T", "G", "C"].map((s, i) => (
            <button
              key={s}
              style={{ color: ["#f2aa44", "#fa5b8c", "#5eeabf", "#2bb6ff"][i] }}
              onClick={() => props.select(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {labels && type === "pump" && (
        <>
          <div className="outside">
            Extracellular · <em>3 Na⁺ ↑</em>
          </div>
          <div className="inside">
            Cytoplasm · <b>2 K⁺ ↓</b>
          </div>
        </>
      )}
    </div>
  );
}
