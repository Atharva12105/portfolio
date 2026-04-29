const canvas = document.querySelector("#network-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const compactViewport = window.matchMedia("(max-width: 560px)").matches;

let width = 0;
let height = 0;
let points = [];

function resizeCanvas() {
  if (!canvas || !ctx) {
    return;
  }

  const ratio = window.devicePixelRatio || 1;
  width = canvas.offsetWidth;
  height = canvas.offsetHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const density = compactViewport ? 32000 : 20000;
  const minimum = compactViewport ? 24 : 44;
  const total = Math.max(minimum, Math.floor((width * height) / density));
  points = Array.from({ length: total }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.42,
    vy: (Math.random() - 0.5) * 0.42,
    r: 1.3 + Math.random() * 2.1,
  }));
}

function draw() {
  if (!canvas || !ctx) {
    return;
  }

  ctx.clearRect(0, 0, width, height);

  for (const point of points) {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;
  }

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = points[i];
      const b = points[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 150) {
        ctx.strokeStyle = `rgba(167, 243, 233, ${0.24 * (1 - distance / 150)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  for (const point of points) {
    ctx.fillStyle = "rgba(226, 176, 68, 0.55)";
    ctx.beginPath();
    ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!reducedMotion && !compactViewport) {
    requestAnimationFrame(draw);
  }
}

function initReveal() {
  const revealItems = document.querySelectorAll(
    ".role-strip > div, .intro-grid, .section-heading, .project-card, .skill-group, .timeline article, .cert-grid article, .contact-section",
  );

  for (const item of revealItems) {
    item.classList.add("reveal");
  }

  if (reducedMotion || !("IntersectionObserver" in window)) {
    for (const item of revealItems) {
      item.classList.add("is-visible");
    }
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 },
  );

  for (const item of revealItems) {
    observer.observe(item);
  }
}

function initInteractiveCards() {
  if (reducedMotion || compactViewport || !window.matchMedia("(pointer: fine)").matches) {
    return;
  }

  const cards = document.querySelectorAll(
    ".project-card, .skill-group, .cert-grid article, .timeline article, .role-strip > div, .about-panel",
  );

  for (const card of cards) {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const xPercent = x / rect.width;
      const yPercent = y / rect.height;
      const rotateY = (xPercent - 0.5) * 8;
      const rotateX = (0.5 - yPercent) * 8;

      card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
      card.style.setProperty("--glow-x", `${(xPercent * 100).toFixed(1)}%`);
      card.style.setProperty("--glow-y", `${(yPercent * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--glow-x", "50%");
      card.style.setProperty("--glow-y", "50%");
    });
  }
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
draw();
initReveal();
initInteractiveCards();
