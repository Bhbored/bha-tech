// The canvas sits behind the three Blender passes. All distances below are
// relative to the width of a single pass, independent of device pixel ratio.
const tau = Math.PI * 2;

export function createParticleField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const sparks = Array.from({ length: 164 }, () => ({
    angle: Math.random() * tau,
    distance: Math.random() * 0.44 + 0.26,
    speed: Math.random() * 0.045 + 0.02,
    size: Math.random() ** 3 * 1.45 + 0.43,
    phase: Math.random() * tau,
  }));

  function drawOrbit(time: number, radius: number, tilt: number, direction: number) {
    if (!context) return;
    context.save();
    context.rotate(tilt);
    const angle = time * direction * 0.29 + tilt;
    const height = radius * 0.37;
    context.beginPath();
    context.ellipse(0, 0, radius, height, 0, 0, tau);
    context.strokeStyle = "rgba(255,130,75,0.2)";
    context.lineWidth = 0.85;
    context.stroke();

    const x = radius * Math.cos(angle);
    const y = height * Math.sin(angle);
    const tail = angle - 0.48 * direction;
    const trail = context.createLinearGradient(
      radius * Math.cos(tail),
      height * Math.sin(tail),
      x,
      y,
    );
    trail.addColorStop(0, "rgba(255,86,12,0)");
    trail.addColorStop(1, "#ff7b38");
    context.beginPath();
    context.ellipse(0, 0, radius, height, 0, tail, angle, direction < 0);
    context.strokeStyle = trail;
    context.lineWidth = 1.6;
    context.stroke();
    context.shadowColor = "#ff5b16";
    context.shadowBlur = 11;
    context.fillStyle = "#ffb171";
    context.beginPath();
    context.arc(x, y, 3, 0, tau);
    context.fill();
    context.restore();
  }

  function draw(time: number) {
    if (!context) return;
    const unit = canvas.width / 1520;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.translate(canvas.width / 2, canvas.height / 2);
    context.scale(unit, unit);
    drawOrbit(time, 595, -0.39, 1);
    drawOrbit(time, 610, -0.29, -1);
    for (const spark of sparks) {
      const a = spark.angle + time * spark.speed;
      const distance = spark.distance * 1000;
      const brightness = 0.5 + 0.4 * Math.sin(spark.phase + time * 1.8);
      const x = distance * Math.cos(a);
      const y = distance * Math.sin(a) * 0.8;
      context.globalAlpha = brightness;
      context.fillStyle = spark.size > 1.1 ? "#ff6828" : "#ffbf8a";
      context.beginPath();
      context.arc(x, y, spark.size, 0, tau);
      context.fill();
    }
    context.restore();
  }

  return {
    draw,
    resize(time: number) {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw(time);
    },
  };
}
