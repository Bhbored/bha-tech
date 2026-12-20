import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { team } from "../data/marketing";

function Portrait({ src }: { src?: string }) {
  const [ready, setReady] = useState(false);

  return (
    <>
      {!ready && <span className="portrait-placeholder" aria-hidden="true">Photo pending</span>}
      {src && (
        <img
          src={src}
          alt=""
          loading="lazy"
          onLoad={({ currentTarget }) => setReady(currentTarget.naturalWidth > 1)}
          onError={() => setReady(false)}
          style={{ visibility: ready ? "visible" : "hidden" }}
        />
      )}
    </>
  );
}

const count = team.length;
const wrap = (index: number) => ((index % count) + count) % count;
const angle = 360 / count;

export function TeamCarousel() {
  const [step, setStep] = useState(0);
  const selected = wrap(step);
  const member = team[selected];
  const hoverTimer = useRef<number | undefined>(undefined);
  const hoverTarget = useRef<HTMLElement | null>(null);
  const lastPointer = useRef({ x: -1, y: -1 });

  function clearHover() {
    window.clearTimeout(hoverTimer.current);
    hoverTarget.current = null;
  }

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  function turn(delta: number) {
    clearHover();
    setStep((current) => current + delta);
  }

  function select(index: number) {
    clearHover();
    setStep((current) => {
      const distance = wrap(index - current);
      return current + (distance > count / 2 ? distance - count : distance);
    });
  }

  function handleHover(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.pointerType !== "mouse") return;
    const { clientX: x, clientY: y, currentTarget: target } = event;
    if (x === lastPointer.current.x && y === lastPointer.current.y) return;
    lastPointer.current = { x, y };
    if (index === selected) {
      clearHover();
      return;
    }
    if (hoverTarget.current === target) return;
    clearHover();
    hoverTarget.current = target;
    // CSS movement beneath a stationary pointer must not start another turn.
    hoverTimer.current = window.setTimeout(() => {
      if (target.matches(":hover")) select(index);
      else clearHover();
    }, 240);
  }

  return (
    <div
      className="team-carousel"
      role="group"
      aria-label="Founder portraits"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        turn(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="portrait-stage" onPointerLeave={clearHover}>
        <div className="portrait-perspective">
          <div className="portrait-wheel" style={{ "--portrait-spin": `${-step * angle}deg` } as CSSProperties}>
            {team.map((founder, index) => (
              <div
                key={founder.name}
                className="portrait-slot"
                style={{
                  "--portrait-slot": `${index * angle}deg`,
                  "--portrait-yaw": index === selected ? "0deg" : wrap(index - selected) === 1 ? "11deg" : "-11deg",
                } as CSSProperties}
              >
                <button
                  className="portrait-option"
                  type="button"
                  aria-label={founder.name}
                  aria-pressed={index === selected}
                  onPointerMove={(event) => handleHover(event, index)}
                  onPointerLeave={clearHover}
                  onClick={() => select(index)}
                >
                  <Portrait src={founder.portrait} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="team-caption">
        <div aria-live="polite" aria-atomic="true">
          <p className="team-counter mono-label">
            {String(selected + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
          <h4 className="team-name">{member.name}</h4>
          <p className="team-role">{member.role}</p>
        </div>
        <div className="team-controls">
          <button className="icon-button" type="button" aria-label="Previous founder" onClick={() => turn(-1)}>
            <ArrowLeft aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Next founder" onClick={() => turn(1)}>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
