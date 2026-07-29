const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (finePointer && !reducedMotion) {
  const canvas = document.querySelector("#poison-smoke");
  const context = canvas.getContext("2d");
  const particles = [];
  let pointer = { x: innerWidth / 2, y: innerHeight / 2 };
  let lastSpawn = 0;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const createParticle = (x, y) => {
    particles.push({
      x: x + (Math.random() - 0.5) * 9,
      y: y + (Math.random() - 0.5) * 9,
      size: 7 + Math.random() * 11,
      growth: 0.45 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.65,
      vy: -0.25 - Math.random() * 0.45,
      alpha: 0.2 + Math.random() * 0.17,
      life: 1,
      hue: Math.random() > 0.45 ? 161 : 128,
    });
  };

  addEventListener("resize", resize);
  addEventListener("pointermove", (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    const now = performance.now();

    if (now - lastSpawn > 14) {
      createParticle(pointer.x, pointer.y);
      createParticle(pointer.x, pointer.y);
      lastSpawn = now;
    }
  });

  const animateSmoke = () => {
    context.clearRect(0, 0, innerWidth, innerHeight);
    context.globalCompositeOperation = "source-over";

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.size += particle.growth;
      particle.life -= 0.014;

      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }

      const gradient = context.createRadialGradient(
        particle.x,
        particle.y,
        0,
        particle.x,
        particle.y,
        particle.size,
      );

      gradient.addColorStop(
        0,
        `hsla(${particle.hue}, 100%, 58%, ${particle.alpha * particle.life})`,
      );
      gradient.addColorStop(
        0.45,
        `hsla(${particle.hue}, 88%, 52%, ${particle.alpha * particle.life * 0.55})`,
      );
      gradient.addColorStop(1, `hsla(${particle.hue}, 90%, 50%, 0)`);

      context.fillStyle = gradient;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }

    requestAnimationFrame(animateSmoke);
  };

  resize();
  animateSmoke();

  document.querySelectorAll(".glass-card").forEach((card) => {
    const current = { rotateX: 0.6, rotateY: 0, lift: 0, depth: 0, scale: 1 };
    const target = { ...current };
    let frame = 0;
    let hovering = false;

    const renderCard = () => {
      Object.keys(current).forEach((key) => {
        current[key] += (target[key] - current[key]) * 0.16;
      });

      card.style.transform =
        `translate3d(0, ${current.lift}px, ${current.depth}px) ` +
        `rotateX(${current.rotateX}deg) rotateY(${current.rotateY}deg) ` +
        `scale(${current.scale})`;

      const moving = Object.keys(current).some(
        (key) => Math.abs(target[key] - current[key]) > 0.002,
      );

      if (moving || hovering) {
        frame = requestAnimationFrame(renderCard);
      } else {
        card.style.transform = "";
        frame = 0;
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(renderCard);
    };

    card.addEventListener("pointerenter", () => {
      hovering = true;
      target.lift = -20;
      target.depth = 58;
      target.scale = 1.027;
      target.rotateX = -1.2;
      start();
    });

    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      target.rotateX = y * -3.8 - 1.2;
      target.rotateY = x * 4.8;
      start();
    });

    card.addEventListener("pointerleave", () => {
      hovering = false;
      Object.assign(target, {
        rotateX: 0.6,
        rotateY: 0,
        lift: 0,
        depth: 0,
        scale: 1,
      });
      start();
    });
  });
}
