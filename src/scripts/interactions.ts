import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let lenis: Lenis | null = null;
let lenisTicker: ((time: number) => void) | null = null;
let context: gsap.Context | null = null;
let controller: AbortController | null = null;

function setupSmoothScroll() {
  if (reduceMotion.matches || lenis) return;

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.35,
    anchors: { offset: -96 },
  });

  lenis.on('scroll', ScrollTrigger.update);
  lenisTicker = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(lenisTicker);
  gsap.ticker.lagSmoothing(0);
}

function destroySmoothScroll() {
  if (!lenis) return;
  if (lenisTicker) gsap.ticker.remove(lenisTicker);
  lenis.destroy();
  lenis = null;
  lenisTicker = null;
}

function cleanupPage() {
  controller?.abort();
  controller = null;
  context?.revert();
  context = null;
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

function revealWithoutMotion() {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.style.opacity = '1';
    el.style.filter = 'none';
    el.style.transform = 'none';
  });
}

function attachSpotlight(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((card) => {
    card.addEventListener(
      'pointermove',
      (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
      },
      { signal, passive: true }
    );
  });
}

function attachTilt(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    let rect: DOMRect | null = null;
    let frame = 0;

    card.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        rect ??= card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        if (frame) return;
        frame = requestAnimationFrame(() => {
          gsap.to(card, {
            rotateY: x * 7,
            rotateX: -y * 7,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: 'auto',
          });
          frame = 0;
        });
      },
      { signal, passive: true }
    );

    card.addEventListener(
      'pointerleave',
      () => {
        rect = null;
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' });
      },
      { signal }
    );
  });
}

function attachMagneticButtons(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((button) => {
    const moveX = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
    const moveY = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });

    button.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = button.getBoundingClientRect();
        moveX((event.clientX - (rect.left + rect.width / 2)) * 0.28);
        moveY((event.clientY - (rect.top + rect.height / 2)) * 0.28);
      },
      { signal, passive: true }
    );

    button.addEventListener(
      'pointerleave',
      () => {
        moveX(0);
        moveY(0);
      },
      { signal }
    );
  });
}

function attachLiquidImages(signal: AbortSignal) {
  const displacement = document.getElementById('liquid-displacement');
  const turbulence = document.getElementById('liquid-turbulence');
  if (!displacement || !turbulence) return;

  document.querySelectorAll<HTMLElement>('[data-liquid-image]').forEach((card) => {
    const image = card.querySelector<HTMLElement>('img');
    if (!image) return;

    card.addEventListener(
      'pointerenter',
      () => {
        image.style.filter = 'url(#liquid-distortion)';
        gsap.to(displacement, { attr: { scale: 18 }, duration: 0.55, ease: 'power2.out', overwrite: true });
        gsap.to(turbulence, {
          attr: { baseFrequency: 0.02 },
          duration: 1.6,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      },
      { signal }
    );

    card.addEventListener(
      'pointerleave',
      () => {
        gsap.killTweensOf(turbulence);
        gsap.to(displacement, {
          attr: { scale: 0 },
          duration: 0.45,
          ease: 'power2.inOut',
          overwrite: true,
          onComplete: () => {
            if (!card.matches(':hover')) image.style.filter = '';
          },
        });
      },
      { signal }
    );
  });
}

function attachContactForm(signal: AbortSignal) {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  if (!form) return;

  const status = document.querySelector<HTMLElement>('#form-status');
  const submitButton = form.querySelector<HTMLButtonElement>('[type="submit"]');

  const validators: Record<string, (value: string) => string> = {
    name: (value) => (value.trim().length < 2 ? 'Escribe tu nombre (al menos 2 caracteres).' : ''),
    email: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Introduce un email válido.',
    message: (value) =>
      value.trim().length < 10 ? 'Cuéntame un poco más (al menos 10 caracteres).' : '',
  };

  const showError = (field: string, message: string) => {
    const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${field}"]`);
    const error = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (error) error.textContent = message;
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    return input;
  };

  form.addEventListener(
    'input',
    (event) => {
      const input = event.target as HTMLInputElement | HTMLTextAreaElement;
      const field = input.name;
      if (validators[field] && input.getAttribute('aria-invalid') === 'true') {
        showError(field, validators[field](input.value));
      }
    },
    { signal }
  );

  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      let firstInvalid: HTMLElement | null = null;

      for (const [field, validate] of Object.entries(validators)) {
        const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${field}"]`);
        const error = validate(input?.value ?? '');
        const invalidInput = showError(field, error);
        if (error && !firstInvalid) firstInvalid = invalidInput ?? null;
      }

      if (firstInvalid) {
        if (status) status.textContent = 'Revisa los campos marcados antes de continuar.';
        firstInvalid.focus();
        return;
      }

      if (submitButton) submitButton.disabled = true;
      if (status) status.textContent = 'Abriendo tu cliente de correo…';

      const data = new FormData(form);
      const name = String(data.get('name') ?? '').trim();
      const email = String(data.get('email') ?? '').trim();
      const message = String(data.get('message') ?? '').trim();
      const subject = encodeURIComponent(`Hola Juan, soy ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
      window.location.href = `mailto:juanernestocorderopozo@gmail.com?subject=${subject}&body=${body}`;

      // To receive submissions without an email client, replace the mailto above
      // with a fetch() to your own endpoint (Formspree, Resend, a serverless fn).
      if (submitButton) submitButton.disabled = false;
    },
    { signal }
  );
}

function animatePage() {
  context = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
      const delay = Number(element.dataset.revealDelay ?? 0);
      gsap.fromTo(
        element,
        { autoAlpha: 0, filter: 'blur(12px)', y: 40 },
        {
          autoAlpha: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 0.9,
          delay,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        }
      );
    });

    const timelineFill = document.querySelector<HTMLElement>('.timeline-fill');
    const timeline = document.querySelector<HTMLElement>('.timeline');
    if (timelineFill && timeline) {
      gsap.fromTo(
        timelineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 78%',
            end: 'bottom 72%',
            scrub: 0.6,
          },
        }
      );
    }
  });
}

function setupPage() {
  cleanupPage();
  document.documentElement.classList.toggle('js-motion', !reduceMotion.matches);

  if (reduceMotion.matches) {
    revealWithoutMotion();
    controller = new AbortController();
    attachContactForm(controller.signal);
    return;
  }

  setupSmoothScroll();
  lenis?.resize();

  controller = new AbortController();
  const { signal } = controller;

  animatePage();
  attachSpotlight(signal);
  attachTilt(signal);
  attachMagneticButtons(signal);
  attachLiquidImages(signal);
  attachContactForm(signal);
}

function handleMotionPreferenceChange() {
  if (reduceMotion.matches) destroySmoothScroll();
  setupPage();
}

document.addEventListener('astro:page-load', setupPage);
document.addEventListener('astro:before-swap', cleanupPage);
reduceMotion.addEventListener('change', handleMotionPreferenceChange);

setupPage();
