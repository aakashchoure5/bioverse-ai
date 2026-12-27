import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const PI = Math.PI,
  tau = 2 * PI,
  { sin, cos } = Math;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const anchors: Record<
  string,
  [number, number, number, string, string, number, number]
> = {
  mem: [-1.55, 1.92, 0.25, "Cell membrane", "#55e8ff", -0.75, 0.83],
  nuc: [-0.72, 0.35, 1.65, "Nucleus", "#c899ff", -0.94, 0.28],
  rough: [-1.45, -0.65, 1.2, "Rough ER", "#7cb5ff", -0.88, -0.52],
  mito: [1.1, 1.66, 1.1, "Mitochondrion", "#ff9466", 0.72, 0.88],
  golgi: [1.7, 0.12, 1, "Golgi apparatus", "#ffd874", 0.91, 0.33],
  lyso: [1.99, -1.13, 0.7, "Lysosome", "#7aeec0", 0.83, -0.56],
  smooth: [0.33, -1.77, 1, "Smooth ER", "#5bd0ff", 0.18, -0.99],
  skel: [-2, -1.5, 0.1, "Cytoskeleton", "#6debcf", -0.7, -0.8],
  ribo: [-1.6, 0.87, 1.1, "Ribosomes", "#ef9eff", -0.93, 0.55],
};
type Pt = T.Vector3;
type Color = number | string;
export function model(
  type: string,
  level: number,
  simple: boolean,
  slice: boolean,
  transparent: boolean,
) {
  let seed = 731;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rnd = (a = 1) => a * (random() - 0.5) * 2;
  const root = new T.Group(),
    parts: Record<string, T.Group> = {},
    anims: ((s: number, t: number, time: number) => void)[] = [];
  const group = (id: string) => {
    if (!parts[id]) {
      let g = new T.Group();
      g.name = id;
      root.add(g);
      parts[id] = g;
    }
    return parts[id];
  };
  const batches = new Map<
    string,
    { id: string; m: T.Material; geos: T.BufferGeometry[] }
  >();
  const smooth = level * 4 + 8;
  function mat(c: Color, o = 1, gloss = 32, shine = 0x4a5c74) {
    const m = new T.MeshPhongMaterial({
      color: c,
      shininess: gloss,
      specular: shine,
      emissive: new T.Color(c).multiplyScalar(0.12),
      side: T.DoubleSide,
      transparent: o < 1,
      opacity: o,
      depthWrite: o === 1,
    });
    if (!simple && level > 1)
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 vObj;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n vObj=position;",
          );
        shader.fragmentShader =
          "varying vec3 vObj;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
 float a = dot(vObj,vec3(4.0,3.0,4.0));
 float g = sin(a*5. + sin(vObj.x*13.)*2.+sin(vObj.y*16.))*sin(vObj.z*24. + cos(a))*sin(vObj.y*17.);
 float n = fract(sin(dot(floor(vObj*145.), vec3(12.9898,78.233,3.414)))*43758.5453);
 float edge=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.),2.5);
 outgoingLight=outgoingLight*(.93+g*.17+.16*n)+edge*(diffuseColor.rgb*0.65+vec3(.04,.10,.17));
 #include <opaque_fragment>`,
          );
      };
    return m;
  }
  function add(
    id: string,
    geo: T.BufferGeometry,
    col: Color | T.Material,
    o = 1,
  ) {
    if (typeof col == "object") {
      let ob = new T.Mesh(geo, col);
      group(id).add(ob);
      return ob;
    }
    const key = id + col + o;
    if (!batches.has(key)) batches.set(key, { id, m: mat(col, o), geos: [] });
    batches.get(key)!.geos.push(geo);
  }
  const ball = (
    id: string,
    p: Pt,
    r: number,
    c: Color | T.Material,
    o = 1,
    sy = 1,
    sz = 1,
    n = r > 0.26 ? smooth * 2 : r > 0.09 ? smooth : 7,
  ) =>
    add(
      id,
      new T.SphereGeometry(r, n, Math.max(4, Math.floor(n * 0.66)))
        .scale(1, sy, sz)
        .translate(p.x, p.y, p.z),
      c,
      o,
    );
  const tube = (
    id: string,
    pts: Pt[],
    r: number,
    c: Color | T.Material,
    o = 1,
    n = 7,
  ) =>
    add(
      id,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts),
        pts.length * 2,
        r,
        n,
        false,
      ),
      c,
      o,
    );
  const span = (n: number, fn: (u: number, i: number) => Pt) =>
    Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  function shell(
    id: string,
    geo: T.BufferGeometry,
    color: string,
    opacity: number,
    edge: number,
    back = false,
  ) {
    const m = new T.ShaderMaterial({
      uniforms: {
        tint: { value: new T.Color(color) },
        alpha: { value: opacity },
        strength: { value: edge },
      },
      transparent: true,
      depthWrite: false,
      side: back ? T.BackSide : T.FrontSide,
      vertexShader: `varying vec3 n; varying vec3 v; varying vec3 p;
void main(){n=normalize(normalMatrix*normal); p=position; vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}`,
      fragmentShader: `varying vec3 n; varying vec3 v; varying vec3 p; uniform vec3 tint; uniform float alpha;uniform float strength;
void main(){vec3 N=normalize(n); float d=abs(dot(N,normalize(v)));float f=pow(1.-d,2.);
float r=sin(56.*p.y+8.*sin(p.x*17.)+sin(10.*p.z))*sin(50.*p.z+sin(19.*p.y))*cos(62.*p.x);
float h=pow(max(dot(N,normalize(vec3(-.45,.7,.6))),0.),30.)+pow(max(dot(N,normalize(vec3(.8,.2,.55))),0.),72.);
gl_FragColor=vec4(tint*(.35+1.04*f+.22*r)+vec3(.6,.85,1.)*(.42*f+.45*h),min(.97,alpha+strength*(f+.4*h+.08*r)));
#include <colorspace_fragment>
}`,
    });
    let ob = add(id, geo, m)!;
    ob.renderOrder = back ? -3 : 3;
    return ob;
  }
  const distort = (g: T.BufferGeometry, fn: (p: Pt) => Pt) => {
    let a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const p = fn(V().fromBufferAttribute(a, i));
      a.setXYZ(i, p.x, p.y, p.z);
    }
    g.computeVertexNormals();
    return g;
  };
  function mito(x: number, y: number, z: number, angle: number, scale = 1) {
    const p = (a: number, b: number, d: number) => {
      b += a * a * 0.31 + 0.04 * sin(6 * a);
      return V(
        (a * cos(angle) - b * sin(angle)) * scale + x,
        (a * sin(angle) + b * cos(angle)) * scale + y,
        z + d * scale,
      );
    };
    const skin = (f: number, cut: boolean) =>
      distort(
        new T.SphereGeometry(1, 44, 28, cut ? PI : 0, cut ? PI : tau),
        (v) =>
          p(
            v.x * 0.69 * f,
            v.y * 0.31 * f * (1 + 0.09 * sin(9 * v.x)),
            v.z * 0.32 * f,
          ),
      );
    add("mito", skin(1, true), "#ff461b");
    add("mito", skin(0.93, true), "#972243");
    tube(
      "mito",
      span(54, (u) =>
        p(
          0.676 * cos(u * tau),
          0.293 * sin(u * tau) * (1 + 0.09 * sin(9 * cos(u * tau))),
          0,
        ),
      ),
      0.035 * scale,
      "#ff8a48",
    );
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.122,
        h = Math.sqrt(1 - (a * a) / 0.44) * 0.26,
        b = i % 2 ? -1 : 1;
      tube(
        "mito",
        span(9, (u) =>
          p(
            a + 0.03 * sin(u * 5 + i),
            b * h * (1 - u * 1.63),
            -0.02 + 0.07 * sin(u * PI),
          ),
        ),
        0.037 * scale,
        i % 3 ? "#ff7131" : "#ff9850",
      );
    }
    if (!simple) shell("mito", skin(1.02, false), "#ff672f", 0.07, 0.62);
  }
  function cell() {
    const form = (s: number) =>
      distort(
        new T.SphereGeometry(
          1,
          level * 28 + 32,
          level * 18 + 24,
          slice ? PI * 0.56 : 0,
          slice ? PI * 1.44 : tau,
        ),
        (p) => {
          let f =
            s *
            (1 +
              0.045 * sin(4 * p.x + 2 * p.y + 0.9) * cos(4 * p.y - 3 * p.z) +
              0.027 * sin(p.x * 8 + p.y * 6 + 5 * p.z) +
              0.016 * cos(11 * p.y - 3 * p.z) * sin(8 * p.x));
          return V(3.02 * p.x * f, 2.51 * p.y * f + 0.23 * p.x, 2.05 * p.z * f);
        },
      );
    shell("mem", form(1.004), "#19ade4", transparent ? 0.022 : 0.57, 1.13);
    shell("mem", form(0.958), "#26b8dd", transparent ? 0.025 : 0.25, 0.77);
    shell("mem", form(1), "#1054a5", 0.36, 1, true);
    if (!simple) {
      for (let i = 0; i < level * 400; i++) {
        const v = V(rnd(), rnd(), rnd()).normalize(),
          r = random() ** 0.29;
        let p = v.multiplyScalar(r);
        p.set(p.x * 2.89, p.y * 2.36 + 0.2 * p.x, p.z * 1.97);
        if (p.z > 1.1 && r < 0.85) continue;
        ball(
          "mem",
          p,
          random() ** 4 * 0.052 + 0.009,
          i % 4 ? "#58d7ff" : "#d8ecff",
          i % 3 ? 0.36 : 0.66,
        );
      }
      for (let i = 0; i < 42; i++) {
        let a = rnd(PI),
          b = rnd(PI),
          z = rnd(0.7) - 0.64;
        tube(
          "skel",
          span(12, (u) =>
            V(
              2.84 * (cos(a) * (1 - u) + cos(b) * u) + 0.11 * sin(u * 11 + i),
              2.26 * (sin(a) * (1 - u) + sin(b) * u) + 0.2 * cos(5 * u + i),
              z + 0.35 * sin(u * 7),
            ),
          ),
          0.012,
          i % 2 ? "#40b4cf" : "#23c1bc",
          0.43,
        );
      }
    }
    const ctr = V(-0.42, 0.21, 0.69);
    const atom = (r: number) =>
      distort(new T.SphereGeometry(r, 54, 42), (p) =>
        p
          .multiplyScalar(
            1 + 0.023 * sin(p.x * 9) * cos(p.y * 8) * sin(7 * p.z),
          )
          .add(ctr),
      );
    add("nuc", atom(0.82), "#7433be");
    shell("nuc", atom(0.925), "#cf75ff", 0.21, 0.91);
    ball("nuc", V(-0.5, 0.25, 1.36), 0.354, "#9326b6");
    shell(
      "nuc",
      new T.SphereGeometry(0.37, 38, 28).translate(-0.5, 0.25, 1.36),
      "#ffb3fd",
      0.1,
      0.78,
    );
    for (let i = 0; i < (simple ? 40 : 225); i++) {
      const v = V(rnd(), rnd(), rnd()).normalize(),
        p = v.clone().multiplyScalar(0.86).add(ctr);
      if (i % 4 === 0) {
        let torus = new T.TorusGeometry(0.059, 0.019, 6, 12);
        torus.applyQuaternion(
          new T.Quaternion().setFromUnitVectors(V(0, 0, 1), v),
        );
        add("nuc", torus.translate(...p.toArray()), "#d193fb");
      } else
        ball(
          "nuc",
          p,
          0.018 + random() * 0.045,
          i % 2 ? "#913cd8" : "#de89fc",
          0.62,
        );
    }
    if (!simple)
      for (let i = 0; i < 26; i++) {
        let a = rnd(PI),
          b = rnd(PI);
        tube(
          "nuc",
          span(27, (u) =>
            V(
              cos(a + u * 2) * sin(b + u + 0.15 * sin(15 * u)),
              cos(b + u + 0.15 * sin(u * 15)),
              sin(a + u * 2) * sin(b + u + 0.15 * sin(u * 15)),
            )
              .multiplyScalar(0.833)
              .add(ctr),
          ),
          0.014,
          "#cc7bff",
          0.53,
        );
      }
    // Flattened cisternae curve around the nuclear envelope.
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        let rr = 1.01 + i * 0.118;
        const p = (u: number, t: number) => {
          let a =
            (j ? -0.91 : 1.41) +
            u * (j ? 1.85 : 2.89) +
            0.12 * sin(i * 2 + 0.4) -
            0.038 * i;
          const r =
            rr +
            0.087 * cos(7 * a + i * 0.38) +
            0.044 * sin(5 * a + t * 2) +
            0.15 * t;
          return V(
            -0.42 + r * cos(a),
            0.21 + r * sin(a) * 0.93,
            0.92 +
              0.1 * sin(4 * a + i * 0.63) +
              t * 0.36 -
              i * 0.031 +
              0.097 * cos(9 * a),
          );
        };
        const g = distort(new T.PlaneGeometry(1, 1, 52, 10), (v) =>
          p(v.x + 0.5, v.y * 2),
        );
        add("rough", g, j ? "#3a68c8" : "#3456ae");
        tube(
          "rough",
          span(44, (u) => p(u, 1)),
          0.046,
          i % 2 ? "#719cfb" : "#638af2",
        );
        for (let k = 0; k < (simple ? 6 : 27); k++)
          ball(
            "ribo",
            p(random(), 1).add(V(rnd(0.039), rnd(0.04), 0.045)),
            0.028 + random() * 0.013,
            k % 3 ? "#a2c9ff" : "#eca9ff",
          );
      }
    for (let i = 0; i < 6; i++) {
      const p = (u: number, t = 0) =>
        V(
          1.12 + 1.08 * u + 0.115 * sin(u * 6 + i * 0.5) + t * 0.04,
          0.68 -
            0.153 * i -
            0.4 * u +
            0.14 * cos(PI * 2 * u + 0.22 * i) +
            0.078 * t,
          1.02 + 0.12 * sin(5 * u + i * 0.8) + 0.23 * t,
        );
      add(
        "golgi",
        distort(new T.PlaneGeometry(1, 1, 32, 8), (v) => p(v.x + 0.5, v.y * 2)),
        "#eb7726",
      );
      tube(
        "golgi",
        span(27, (u) => p(u, 1)),
        0.059,
        i % 2 ? "#ffb741" : "#ffce60",
      );
      for (let u of [0, 1]) {
        ball("golgi", p(u, 1), 0.087, "#ffac35");
        ball(
          "golgi",
          p(u, 1).add(V(u ? 0.17 : -0.13, rnd(0.26), rnd(0.2))),
          random() * 0.064 + 0.035,
          "#ffb343",
        );
      }
    }
    for (let i = 0; i < 13; i++) {
      let a = i * 0.36;
      tube(
        "smooth",
        span(33, (u) =>
          V(
            -0.89 + u * 1.97 + 0.08 * sin(u * 19 + i * 2),
            -1.95 +
              0.052 * i +
              0.14 * sin(u * 14 + a) +
              0.26 * u +
              0.065 * cos(u * 24 + i),
            0.64 + 0.18 * sin(9 * u + i) + 0.12 * cos(u * 22),
          ),
        ),
        0.047,
        i % 3 ? "#249dd4" : "#60b4e4",
      );
    }
    mito(1.04, 1.65, 0.94, -0.32, 1.02);
    mito(-2.17, 0.84, 0.74, 1.12, 0.84);
    mito(1.1, -1.32, 1.05, 0.64, 0.9);
    mito(-1.48, -1.54, 0.74, -0.74, 0.79);
    mito(2.38, 0.86, -0.03, -1.35, 0.68);
    mito(-0.72, 1.79, -0.12, 0.38, 0.66);
    for (const [x, y, z, r] of [
      [2, -1.05, 0.72, 0.25],
      [-2.44, -0.39, 0.76, 0.208],
      [0.22, 1.95, 0.17, 0.23],
      [-1.5, 1.48, 0.54, 0.16],
      [0.39, -0.88, 1.34, 0.155],
      [2.52, 0.04, 0.71, 0.154],
      [-0.14, -2.06, 0.63, 0.127],
    ]) {
      const p = V(x, y, z);
      ball("lyso", p, r * 0.81, "#078c90");
      shell(
        "lyso",
        new T.SphereGeometry(r, 24, 16).translate(x, y, z),
        "#49ffcd",
        0.16,
        1,
      );
      for (let i = 0; i < 34; i++)
        ball(
          "lyso",
          V(rnd(), rnd(), rnd())
            .normalize()
            .multiplyScalar(r * 0.83)
            .add(p),
          r * 0.107,
          i % 2 ? "#30d9ac" : "#87ffc3",
        );
    }
    if (!simple)
      for (let i = 0; i < 130; i++) {
        const a = rnd(PI),
          r = 0.7 + random() * 0.22;
        const p = V(
            3 * r * cos(a),
            2.45 * r * sin(a) + 0.18 * cos(a),
            rnd(0.76),
          ),
          s = random() ** 3 * 0.126 + 0.026;
        ball(
          "traffic",
          p,
          s,
          ["#48cadd", "#7c82e7", "#5aaccf", "#218ca8", "#9780e0"][i % 5],
          0.78,
        );
      }
    for (let i = 0; i < 8; i++) {
      const ob = ball("traffic", V(), 0.056, mat("#fff599"))!;
      anims.push((s, t, time) => {
        const u = (i * 0.125 + time * 0.04) % 1;
        ob.position.set(
          0.5 + 2.05 * u,
          0.48 * sin(6 * u + i * 0.2) + 0.21,
          1.31,
        );
      });
    }
  }
  function dna() {
    for (let j = 0; j < 2; j++) {
      const path = (u: number) =>
        V(
          (u - 0.5) * 5.5,
          cos(10 * u + PI * j) * 0.92,
          sin(10 * u + PI * j) * 0.92,
        );
      tube(
        "dna",
        span(78, (u) => path(u)),
        0.078,
        j ? "#579aff" : "#ba77ff",
      );
      for (let i = 0; i <= 28; i++) {
        const p = path(i / 28),
          mid = V(p.x, 0, 0);
        ball("dna", p, 0.121, j ? "#86dcff" : "#f2acff");
        const b = [0, 1, 3, 2, 1, 0, 3, 1, 2][i % 9] ^ j;
        tube(
          ["A", "T", "G", "C"][b],
          [p, mid.lerp(p, 0.04)],
          0.071,
          ["#f2aa44", "#fa5b8c", "#5eeabf", "#2bb6ff"][b],
        );
      }
    }
    root.rotation.z = 0.52;
  }
  function chromosome() {
    for (let j of [-1, 1]) {
      for (let i = 0; i < 28; i++) {
        const u = i / 27,
          p = (t: number) =>
            V(
              j * (0.28 + Math.abs(t - 0.61) * 1.43),
              -2.2 + t * 4.35,
              0.14 * sin(t * 9),
            );
        ball("chrom", p(u), 0.303, i % 6 < 2 ? "#8453cb" : "#bb87f9");
        for (let k = 0; k < 6; k++)
          ball(
            "chrom",
            p(u).add(V(rnd(0.18), rnd(0.13), rnd(0.18))),
            0.164,
            "#ab79fa",
          );
      }
      ball("Centromere", V(j * 0.32, 0.45, 0.2), 0.24, "#ff9661");
    }
  }
  function membrane() {
    for (let i = -12; i <= 12; i++)
      for (let k = -4; k <= 4; k++)
        for (let j of [-1, 1]) {
          if (Math.abs(i) < 5 && k >= -2) continue;
          const x = i * 0.25,
            y = j * 0.61 + sin(i * 0.2) * 0.09,
            z = k * 0.28;
          ball("mem", V(x, y, z), 0.135, "#3cbfd6");
          for (let d of [-1, 1])
            tube(
              "bilayer",
              [
                V(x + d * 0.05, y, z),
                V(x + d * 0.05, y - j * 0.26, z),
                V(x + d * 0.08, y - j * 0.51, z + 0.03),
              ],
              0.033,
              "#bea2ff",
            );
        }
    for (let j of [-1, 1]) {
      const ob = ball(
        "pump",
        V(),
        0.396,
        mat(j > 0 ? "#8655cc" : "#9972f0"),
        1,
        2.7,
        1.8,
      )!;
      anims.push((s, t) => {
        ob.position.x = j * 0.491;
        ob.rotation.z =
          j * 0.43 * (s < 2 ? 1 : s === 2 ? 1 - 2 * t : s < 5 ? -1 : 2 * t - 1);
      });
    }
    for (let j = 0; j < 5; j++) {
      const na = j < 3,
        ob = ball(
          na ? "Na⁺" : "K⁺",
          V(),
          0.154,
          mat(na ? "#ff9458" : "#48ffbd"),
        )!;
      anims.push((s, t) => {
        const f = na
          ? s === 0
            ? t
            : s < 3
              ? 1
              : s === 3
                ? 1 + t
                : 2
          : s < 4
            ? 0
            : s === 4
              ? t
              : 1 + t;
        ob.position.set(
          ((na ? j : j - 3) - (na ? 1 : 0.5)) * (0.37 + Math.abs(f - 1) * 0.22),
          (na ? 1 : -1) * (f - 1) * 1.84,
          0.94 + 0.19 * (1 - Math.abs(f - 1)),
        );
      });
    }
    const atp = ball("ATP", V(), 0.212, mat("#ffde60"))!;
    anims.push((s, t) => {
      atp.visible = s >= 1 && s <= 4;
      atp.position.set(s === 1 ? -1.3 + t * 0.74 : -0.56, -0.69, 1.08);
    });
    root.rotation.x = 0.145;
  }
  if (type === "cell") cell();
  if (type === "dna") dna();
  if (type === "chrom") chromosome();
  if (type === "pump") membrane();
  if (type === "nucleotide" || type === "molecule") {
    const points = [
      V(-2, 0.64),
      V(-1.3, 0.16),
      ...span(4, (u) =>
        V(-0.5 + 0.78 * cos(u * 5.026), 0.78 * sin(u * 5.026), 0.2),
      ),
      ...span(5, (u) => V(1.85 + 0.88 * cos(u * 5.236), 0.88 * sin(u * 5.236))),
    ];
    if (type === "nucleotide") {
      ball("Phosphate", points[0], 0.55, "#ffb959");
      tube(
        "Sugar",
        [
          points[0],
          points[1],
          ...points.slice(4, 7),
          points[2],
          points[3],
          points[4],
        ],
        0.115,
        "#62d5e5",
      );
      tube("Base", [...points.slice(7), points[7]], 0.14, "#b889ff");
      tube("Base", [points[2], points[10]], 0.11, "#ddd1ff");
    } else {
      ball("P", V(), 0.59, "#ffad48");
      for (let [x, y, z] of [
        [1, 1, 1],
        [-1, -1, 1],
        [1, -1, -1],
        [-1, 1, -1],
      ]) {
        tube("O", [V(), V(x, y, z)], 0.1, "#ffffff");
        ball("O", V(x, y, z), 0.41, "#ff5151");
      }
    }
  }
  for (const { id, m, geos } of batches.values()) {
    const geo = mergeGeometries(geos);
    const mesh = new T.Mesh(geo, m);
    group(id).add(mesh);
  }
  for (let [id, g] of Object.entries(parts)) {
    const center = new T.Box3().setFromObject(g).getCenter(V());
    g.userData.center = center;
    g.userData.id = id;
  }
  return { root, parts, anims };
}
