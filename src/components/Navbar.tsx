/* Barra de navegación fija en Preact con detección de scroll, resaltado de sección activa mediante IntersectionObserver, 
menú móvil y selector de tema claro/oscuro (data-theme). */
import { useEffect, useState } from 'preact/hooks';
import { SECTION_VISIBILITY } from '../config/sections';

const ALL_NAV_LINKS = [
  { label: 'Inicio', href: '/#inicio', section: 'inicio' },
  { label: 'Tecnologías', href: '/#tecnologias', section: 'tecnologias' },
  { label: 'Proyectos', href: '/#proyectos', section: 'proyectos' },
  { label: 'Sobre mí', href: '/#sobre-mi', section: 'sobre-mi' },
  { label: 'Contacto', href: '/#contacto', section: 'contacto' },
];

const NAV_LINKS = ALL_NAV_LINKS.filter((link) => {
  if (link.section === 'proyectos') return SECTION_VISIBILITY.projects;
  if (link.section === 'sobre-mi') return SECTION_VISIBILITY.about;
  return true;
});

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('inicio');
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'light' ? 'light' : 'dark');

    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    const setupObserver = () => {
      observer?.disconnect();
      const path = window.location.pathname;
      if (path.startsWith('/proyectos')) {
        setActiveSection('proyectos');
        return;
      }

      const sections = NAV_LINKS.map((l) => document.getElementById(l.section)).filter(
        (el): el is HTMLElement => Boolean(el)
      );
      if (sections.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id);
            }
          }
        },
        { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
      );
      sections.forEach((sec) => observer?.observe(sec));
    };

    setupObserver();
    document.addEventListener('astro:page-load', setupObserver);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('astro:page-load', setupObserver);
      observer?.disconnect();
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  return (
    <header class="fixed top-4 left-1/2 z-50 w-[calc(100%-1.5rem)] -translate-x-1/2 pointer-events-none">
      <nav
        aria-label="Navegación principal"
        class={`pointer-events-auto mx-auto flex items-center justify-between rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled
            ? 'max-w-2xl px-4 py-2 shadow-2xl'
            : 'max-w-4xl px-6 py-3 shadow-lg'
          }`}
        style="background: var(--glass-bg); backdrop-filter: blur(22px) saturate(170%); -webkit-backdrop-filter: blur(22px) saturate(170%); border-color: var(--glass-border); box-shadow: inset 0 1px 0 0 var(--glass-inner-glow), var(--glass-shadow);"
      >
        <a
          href="/#inicio"
          class="flex items-center gap-2.5 font-display text-sm font-bold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-85"
          aria-label="Ir al inicio - Juan Cordero"
        >
          <span
            class="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold text-white"
            style="background: linear-gradient(135deg, var(--accent-violet), var(--accent-cyan));"
          >
            JC
          </span>
          <span class={`hidden sm:inline transition-all duration-300 ${scrolled ? 'text-xs' : 'text-sm'}`}>
            Juan Cordero
          </span>
        </a>

        {/* Desktop links */}
        <ul class="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.section;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  class={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${isActive
                      ? 'text-[var(--text-primary)] bg-white/10 light:bg-black/10'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
                    }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-white/5 text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)]"
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          >
            {theme === 'dark' ? (
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-white/5 text-[var(--text-primary)] md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {menuOpen ? (
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown: kept in the DOM so aria-controls always resolves. */}
      <div
        id="mobile-nav-menu"
        hidden={!menuOpen}
        class="pointer-events-auto mx-auto mt-2 max-w-sm rounded-3xl border p-4 md:hidden"
        style="background: var(--bg-surface-strong); backdrop-filter: blur(24px) saturate(170%); -webkit-backdrop-filter: blur(24px) saturate(170%); border-color: var(--glass-border); box-shadow: var(--glass-shadow);"
      >
        <ul class="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setMenuOpen(false)}
                class={`block rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${activeSection === link.section
                    ? 'bg-white/10 text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
                  }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
