import { useEffect, useState } from 'react';
import { EDUCATION, PROFILE, PROJECTS, SKILLS, UPDATES } from './data/profile';

type TabId = 'about' | 'research' | 'cv';

const TABS: { id: TabId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research & Systems' },
  { id: 'cv', label: 'CV' },
];

function getTabFromHash(): TabId {
  const raw = window.location.hash.replace(/^#/, '').toLowerCase();
  if (raw === 'research' || raw === 'cv' || raw === 'about') {
    return raw;
  }
  return 'about';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => getTabFromHash());
  const [isDark, setIsDark] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );
  const [headshotError, setHeadshotError] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(getTabFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.pushState(null, '', `#${tab}`);
    }
    window.scrollTo(0, 0);
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const copyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PROFILE.email).then(() => {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 1600);
      });
    }
  };

  const featuredProjects = PROJECTS.filter((p) => p.featured);

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-[#111113] dark:text-[#ececef]">
      {/* Minimal top navigation */}
      <header className="no-print sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-[#111113]/95">
        <div className="mx-auto flex max-w-[780px] items-center justify-between px-6 py-4">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              selectTab('about');
            }}
            className="text-[1.05rem] font-semibold tracking-tight text-zinc-900 hover:no-underline dark:text-zinc-100"
          >
            {PROFILE.name}
          </a>

          <nav aria-label="Primary" className="flex items-center gap-5 text-[0.9rem]">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <a
                  key={tab.id}
                  href={`#${tab.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    selectTab(tab.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'font-medium text-zinc-950 underline decoration-zinc-400 underline-offset-4 hover:text-zinc-950 dark:text-white dark:decoration-zinc-500'
                      : 'text-zinc-600 hover:text-zinc-900 hover:no-underline dark:text-zinc-400 dark:hover:text-zinc-100'
                  }
                >
                  {tab.label}
                </a>
              );
            })}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="cursor-pointer rounded border border-zinc-300 px-2.5 py-1 text-[0.78rem] font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[780px] px-6 py-10">
        {activeTab === 'about' && (
          <div className="space-y-10">
            {/* Intro + Headshot Slot */}
            <section className="flex flex-col-reverse gap-8 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-[1.75rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                    {PROFILE.name}
                  </h1>
                  <p className="mt-1 text-[0.95rem] text-zinc-600 dark:text-zinc-400">
                    {PROFILE.role} &middot; {PROFILE.location}
                  </p>
                </div>

                {PROFILE.bio.map((paragraph, index) => (
                  <p key={index} className="text-[0.96rem] leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {paragraph}
                  </p>
                ))}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[0.9rem]">
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="no-print cursor-pointer text-[0.8rem] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    [{copiedEmail ? 'Copied' : 'Copy'}]
                  </button>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <a
                    href="#cv"
                    onClick={(e) => {
                      e.preventDefault();
                      selectTab('cv');
                    }}
                  >
                    CV
                  </a>
                </div>
              </div>

              {/* Headshot slot: drop public/headshot.jpg to replace the monogram */}
              <div className="shrink-0">
                {!headshotError ? (
                  <img
                    src={PROFILE.headshotPath}
                    alt="Farid Parsa"
                    onError={() => setHeadshotError(true)}
                    className="h-32 w-32 rounded-md border border-zinc-200 object-cover dark:border-zinc-800 sm:h-36 sm:w-36"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label="Headshot placeholder for Farid Parsa"
                    className="flex h-32 w-32 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-2xl font-medium tracking-wide text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500 sm:h-36 sm:w-36"
                  >
                    {PROFILE.initials}
                  </div>
                )}
              </div>
            </section>

            {/* Research interests */}
            <section className="space-y-3 border-t border-zinc-200 pt-7 dark:border-zinc-800">
              <h2 className="text-[1.15rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Research interests
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-[0.95rem] text-zinc-800 dark:text-zinc-200">
                {PROFILE.interests.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            {/* Recent updates */}
            <section className="space-y-3 border-t border-zinc-200 pt-7 dark:border-zinc-800">
              <h2 className="text-[1.15rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Recent updates
              </h2>
              <ul className="space-y-2 text-[0.93rem]">
                {UPDATES.map((item, idx) => (
                  <li key={idx} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                    <span className="w-24 shrink-0 font-mono text-[0.82rem] text-zinc-500 dark:text-zinc-400">
                      {item.date}
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200">
                      {item.text}{' '}
                      {item.linkHref && item.linkLabel && (
                        <a href={item.linkHref} target="_blank" rel="noopener noreferrer">
                          [{item.linkLabel}]
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Selected work */}
            <section className="space-y-4 border-t border-zinc-200 pt-7 dark:border-zinc-800">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[1.15rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Selected preprints &amp; systems
                </h2>
                <a
                  href="#research"
                  onClick={(e) => {
                    e.preventDefault();
                    selectTab('research');
                  }}
                  className="text-[0.88rem]"
                >
                  View all &rarr;
                </a>
              </div>

              <div className="space-y-5">
                {featuredProjects.map((project) => (
                  <article key={project.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="font-semibold text-zinc-950 dark:text-white">
                        {project.title}
                      </h3>
                      <span className="text-[0.85rem] text-zinc-500 dark:text-zinc-400">
                        ({project.year})
                      </span>
                    </div>
                    <p className="text-[0.93rem] text-zinc-700 dark:text-zinc-300">
                      {project.summary}
                    </p>
                    {project.links.length > 0 && (
                      <div className="flex flex-wrap gap-3 text-[0.86rem]">
                        {project.links.map((link) => (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            [{link.label}]
                          </a>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'research' && (
          <div className="space-y-8">
            <section className="space-y-2">
              <h1 className="text-[1.6rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Research &amp; Systems
              </h1>
              <p className="text-[0.95rem] text-zinc-600 dark:text-zinc-400">
                Open-source prototypes, preprints, and software systems built to study AI agent governance, local-first authoring, and human-AI engineering workflows.
              </p>
            </section>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {PROJECTS.map((project) => (
                <article key={project.id} className="space-y-3 py-6 first:pt-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-[1.1rem] font-semibold text-zinc-950 dark:text-white">
                        {project.title}
                      </h2>
                      <p className="text-[0.9rem] text-zinc-600 dark:text-zinc-400">
                        {project.subtitle}
                      </p>
                    </div>
                    <span className="font-mono text-[0.8rem] text-zinc-500 dark:text-zinc-400">
                      {project.year} &middot; {project.status}
                    </span>
                  </div>

                  <p className="text-[0.94rem] text-zinc-800 dark:text-zinc-200">
                    {project.summary}
                  </p>

                  <ul className="list-disc space-y-1 pl-5 text-[0.91rem] text-zinc-700 dark:text-zinc-300">
                    {project.highlights.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>

                  {project.links.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-1 text-[0.86rem]">
                      {project.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          [{link.label}]
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'cv' && (
          <div className="space-y-8">
            <section className="flex flex-wrap items-baseline justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
              <div>
                <h1 className="text-[1.6rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Curriculum Vitae
                </h1>
                <p className="mt-1 text-[0.9rem] text-zinc-600 dark:text-zinc-400">
                  {PROFILE.name} &middot; {PROFILE.location} &middot;{' '}
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print cursor-pointer rounded border border-zinc-300 px-3 py-1.5 text-[0.84rem] font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
              >
                Print / Save PDF
              </button>
            </section>

            {/* Education */}
            <section className="space-y-4">
              <h2 className="text-[1.1rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Education
              </h2>
              <div className="space-y-5">
                {EDUCATION.map((edu) => (
                  <div key={edu.institution} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-zinc-950 dark:text-white">
                        {edu.institution}
                      </h3>
                      <span className="font-mono text-[0.82rem] text-zinc-500 dark:text-zinc-400">
                        {edu.period}
                      </span>
                    </div>
                    <p className="text-[0.92rem] text-zinc-700 dark:text-zinc-300">
                      {edu.degree} &middot; {edu.location}
                    </p>
                    {edu.details.length > 0 && (
                      <ul className="list-disc space-y-1 pl-5 text-[0.89rem] text-zinc-600 dark:text-zinc-400">
                        {edu.details.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Technical & Research Projects */}
            <section className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <h2 className="text-[1.1rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Technical &amp; research projects
              </h2>
              <div className="space-y-4">
                {PROJECTS.map((project) => (
                  <div key={project.id} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-zinc-950 dark:text-white">
                        {project.title} — <span className="font-normal text-zinc-700 dark:text-zinc-300">{project.subtitle}</span>
                      </h3>
                      <span className="font-mono text-[0.82rem] text-zinc-500 dark:text-zinc-400">
                        {project.year}
                      </span>
                    </div>
                    <p className="text-[0.9rem] text-zinc-700 dark:text-zinc-300">
                      {project.summary}
                    </p>
                    {project.links.length > 0 && (
                      <div className="flex flex-wrap gap-3 text-[0.84rem]">
                        {project.links.map((link) => (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            [{link.label}]
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <h2 className="text-[1.1rem] font-semibold tracking-tight text-zinc-950 dark:text-white">
                Technical skills
              </h2>
              <dl className="space-y-2 text-[0.92rem]">
                {SKILLS.map((skill) => (
                  <div key={skill.group} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-48 shrink-0 font-medium text-zinc-900 dark:text-zinc-100">
                      {skill.group}:
                    </dt>
                    <dd className="text-zinc-700 dark:text-zinc-300">{skill.items}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        )}
      </main>

      <footer className="no-print border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-[780px] flex-wrap items-center justify-between gap-2 px-6 py-6 text-[0.82rem] text-zinc-500 dark:text-zinc-400">
          <span>
            {PROFILE.name} &middot; {PROFILE.location}
          </span>
          <span>Last updated December 2026</span>
        </div>
      </footer>
    </div>
  );
}
