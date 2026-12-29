import { useEffect, useRef, useState } from "react";
import { WIDTH, HEIGHT } from "./endings/art.js";
import { recovery } from "./endings/recovery.js";
import { drift } from "./endings/drift.js";

const DURATION = 7;

export default function EndingFilm({ victory }) {
  const canvas = useRef(null);
  const playback = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const c = canvas.current.getContext("2d");
    if (!c) return;
    const render = victory ? recovery() : drift();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let elapsed = 0;
    let started;

    function pause() {
      cancelAnimationFrame(frame);
      setPlaying(false);
    }
    function draw(now) {
      elapsed = Math.min(DURATION, (now - started) / 1000);
      render(c, elapsed);
      if (elapsed < DURATION) frame = requestAnimationFrame(draw);
      else setPlaying(false);
    }
    function play() {
      if (elapsed >= DURATION) elapsed = 0;
      started = performance.now() - elapsed * 1000;
      setPlaying(true);
      frame = requestAnimationFrame(draw);
    }
    function syncMotion() {
      pause();
      elapsed = DURATION;
      if (motion.matches) render(c, victory ? 2.92 : 4.2);
      else play();
    }
    playback.current = { play, pause };
    syncMotion();
    motion.addEventListener?.("change", syncMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener?.("change", syncMotion);
      playback.current = null;
    };
  }, [victory]);

  return (
    <figure className="ending-film">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img"
        aria-label={victory
          ? "Three parachutes carry the capsule to splashdown as a rescue boat and helicopter approach."
          : "The capsule tumbles away from the bright edge of Earth, its red beacon fading."} />
      <figcaption>
        <span>{victory ? "Recovery camera" : "Last transmission"}</span>
        <button type="button" onClick={() => {
          if (playing) playback.current?.pause();
          else playback.current?.play();
        }}>{playing ? "Pause" : "Play / replay"}</button>
      </figcaption>
    </figure>
  );
}
