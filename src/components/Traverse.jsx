import { memo, useEffect, useRef } from "react";

const WIDTH = 600;
const HEIGHT = 304;
const points = [[78, 207], [209, 91], [351, 215], [512, 111]];

// Make one deterministic relief plate; moving the rover never repaints the terrain.
function drawTerrain(ctx) {
  let seed = 717;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const z = new Float32Array(WIDTH * HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const ridge = Math.sin((x + y * .47) * .027 + Math.cos(y * .04));
      z[x + y * WIDTH] = ridge * 5 + Math.cos(y * .051 + x * .012) * 3
        + Math.sin(x * .092 + Math.cos(y * .08) * 2) * .8
        + Math.sin(x * .19 + y * .1) * Math.sin(y * .24) * .52;
    }
  }
  function crater(cx, cy, radius) {
    const edge = Math.ceil(radius * 1.4);
    for (let y = Math.max(0, cy - edge); y <= Math.min(HEIGHT - 1, cy + edge); y++) {
      for (let x = Math.max(0, cx - edge); x <= Math.min(WIDTH - 1, cx + edge); x++) {
        const a = Math.atan2(y - cy, x - cx);
        const d = Math.hypot(x - cx, y - cy) / radius
          * (1 + .025 * Math.cos(5*a) + .013 * Math.sin(12*a) + .01 * Math.sin(23*a));
        const bowl = -.28 * Math.min(1, Math.max(0, (1 - d*d) * 1.65));
        const rim = .09 * Math.exp(-70 * (d - 1) ** 2);
        const peak = radius > 48 ? .095 * Math.exp(-45 * d*d) : 0;
        z[x + y * WIDTH] += (bowl + rim + peak) * radius;
      }
    }
  }
  [[56, 42, 58], [205, 248, 43], [313, 35, 32], [502, 119, 91],
    [564, 215, 23], [388, 280, 54], [267, 155, 15]].forEach(args => crater(...args));
  for (let i = 0; i < 126; i++) {
    crater(Math.floor(random()*WIDTH), Math.floor(random()*HEIGHT), 2 + 13 * random() ** 3);
  }
  const image = ctx.createImageData(WIDTH, HEIGHT);
  for (let i = 0; i < z.length; i++) {
    const dx = i % WIDTH ? z[i] - z[i-1] : 0;
    const dy = i >= WIDTH ? z[i] - z[i-WIDTH] : 0;
    const grade = Math.hypot(dx, dy);
    // Cast highlights from the northwest, then draw isolines of equal height.
    const sun = Math.max(-.75, (dx + .65*dy) / Math.hypot(1, grade));
    const contour = Math.abs(z[i] - 3 * Math.round(z[i]/3)) < Math.min(.46, .5*grade);
    const value = 33 + z[i] * .69 + sun * 63 + random() * 12 + (contour ? 23 : 0);
    image.data[4*i] = Math.max(5, value * .54);
    image.data[4*i+1] = Math.max(17, value + 8);
    image.data[4*i+2] = Math.max(14, value * .78 + 5);
    image.data[4*i+3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

const Terrain = memo(function Terrain() {
  const canvas = useRef(null);
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const ctx = canvas.current.getContext("2d");
    if (ctx) drawTerrain(ctx);
  }, []);
  return <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true" />;
});

function Rover({ location, previous, reset }) {
  const [x, y] = points[location];
  return (
    <g className={reset ? "" : "traverse-rover"} style={{ transform: `translate(${x}px,${y}px)` }}>
      <circle r="28" fill="#061009aa" stroke="#ffce83" strokeWidth="2" strokeDasharray="6 4" />
      <g transform={previous > location ? "scale(-1 1)" : undefined} shapeRendering="crispEdges">
        <path d="M-19 0h35v9h-35z" fill="#ffb65e"/>
        <path d="M-15-9h14v9h-14zM2-8h9l6 8H2z" fill="#f3ffdf"/>
        <path d="M4-6h5l3 4H4zM-13-7h9v4h-9z" fill="#18604a"/>
        <path d="M-10-9v-9M-15-18l7 4 4-5" stroke="#fff2d3" strokeWidth="2" fill="none"/>
        <path d="M13 2h5v4h-5z" fill="#fffce0"/>
        {[-14, -1, 12].map(offset => (
          <circle key={offset} cx={offset} cy="10" r="4" fill="#a2b9a2" stroke="#08140d" strokeWidth="3" />
        ))}
      </g>
    </g>
  );
}

export default function Traverse({state, sites}) {
  const track = [0, ...state.log.map(e => sites.indexOf(e.name)).filter(i => i >= 0)];
  const route = track.map(i => points[i]).join(" ");
  return (
    <figure className="traverse">
      <div className="traverse-chart">
        <Terrain />
        <svg viewBox="0 0 600 304" role="img" aria-label={'Traverse: '+track.map(i=>sites[i]).join(' to ')}>
          <defs>
            <pattern id="traverse-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M50 0H0V50" stroke="#9bdcaa46" fill="none"/>
              <path d="M22 25h6m-3-3v6" stroke="#c5ffca69" />
            </pattern>
          </defs>
          <rect width="600" height="304" fill="url(#traverse-grid)"/>
          <polyline points={points.join(' ')} fill="none" stroke="#e9fbe5" strokeDasharray="5 7" strokeWidth="2" />
          <polyline points={route} fill="none" stroke="#041e15" strokeWidth="8" strokeLinejoin="round"/>
          <polyline points={route} fill="none" stroke="#88ffc4" strokeWidth="4" strokeLinejoin="round"/>
          {points.map(([x,y],i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="9" fill={track.includes(i) ? "#88ffc4" : "#efefdf"} stroke="#051910" strokeWidth="4" />
              <g transform={`translate(0 ${i%2 ? -53 : 54})`}>
                <rect x="-60" y="-19" width="120" height="38" rx="3" fill="#061109e6" />
                <text textAnchor="middle" y="9" fill={i===state.loc ? "#ffcd85" : "#e6ffe9"}
                  fontFamily="var(--font-ui)" fontSize="27" fontWeight="bold">{sites[i].toUpperCase()}</text>
              </g>
            </g>
          ))}
          <Rover location={state.loc} previous={track.at(-2)} reset={!state.log.length} />
        </svg>
      </div>
      <figcaption><span>Surface traverse</span><span>Rover / {sites[state.loc]}</span></figcaption>
    </figure>
  );
}
