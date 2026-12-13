import React, { useEffect } from 'react';
import {
  Activity,
  BookOpen,
  Building2,
  Compass,
  ExternalLink,
  GitBranch,
  Layers,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Sun,
  TrendingDown,
  X,
} from 'lucide-react';
import { UI_COPY, type Lang } from '../i18n/enData';

export type ThemeMode = 'dark' | 'light';

export interface NavChapter {
  id: string;
  title: string;
}

interface SidebarNavProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onSetMobileOpen: (open: boolean) => void;
  activeSection: string;
  activeReportSection: string;
  reportChapters: NavChapter[];
  p50Days: number;
  targetP50Date: string;
  asOfDate: string;
  githubRepoUrl: string;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  lang,
  onChangeLang,
  theme,
  onChangeTheme,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onSetMobileOpen,
  activeSection,
  activeReportSection,
  reportChapters,
  p50Days,
  targetP50Date,
  asOfDate,
  githubRepoUrl,
}) => {
  const t = UI_COPY[lang];
  const locale = lang === 'zh' ? 'zh-CN' : 'en-US';

  const sections = [
    { id: 'overview', label: t.nav.overview, icon: Activity },
    { id: 'trajectory', label: t.nav.trajectory, icon: TrendingDown },
    { id: 'conditions', label: t.nav.conditions, icon: Layers },
    { id: 'labs', label: t.nav.labs, icon: Building2 },
    { id: 'forecasts', label: t.nav.forecasts, icon: Compass },
    { id: 'signals', label: t.nav.signals, icon: Radio },
    { id: 'report', label: t.nav.report, icon: BookOpen },
  ];

  // Lock body scroll and close on Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onSetMobileOpen]);

  const handleNavigate = (id: string) => {
    onSetMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}#${id}`);
    }
  };

  const renderNavBody = (isCollapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand + Collapse Header */}
      <div
        className={`h-16 px-4 border-b border-[var(--border-hairline)] flex items-center ${
          isCollapsed ? 'justify-center' : 'justify-between gap-2'
        } shrink-0`}
      >
        {!isCollapsed && (
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('overview');
            }}
            className="font-editorial text-[19px] font-bold tracking-tight text-[var(--ink-primary)] truncate"
          >
            {t.brand}
          </a>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={() => onSetMobileOpen(false)}
            aria-label={t.sidebar.closeMenu}
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? t.sidebar.expand : t.sidebar.collapse}
            aria-label={isCollapsed ? t.sidebar.expand : t.sidebar.collapse}
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer shrink-0"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Mini P50 Live Readout Card */}
      {!isCollapsed ? (
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate('overview');
          }}
          className="mx-3 mt-4 p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors duration-150 block"
        >
          <div className="text-[12.5px] font-medium text-[var(--ink-muted)]">
            {t.sidebar.miniLabel}
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="font-editorial text-[26px] font-bold leading-none text-[var(--accent-primary)]">
              {p50Days.toLocaleString(locale)}
            </span>
            <span className="text-[13px] font-medium text-[var(--ink-primary)]">
              {t.daysUnit}
            </span>
          </div>
          <div className="mt-1.5 text-[12.5px] text-[var(--ink-secondary)] tabular-nums">
            {targetP50Date} · {t.asOfLabel} {asOfDate.slice(5)}
          </div>
        </a>
      ) : (
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate('overview');
          }}
          title={`${t.sidebar.miniLabel}: ${p50Days} ${t.daysUnit}`}
          className="mx-2 mt-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center block tabular-nums hover:border-[var(--accent-primary)] transition-colors duration-150"
        >
          <div className="text-[14px] font-bold text-[var(--accent-primary)] leading-tight">
            {p50Days}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">{t.daysUnit}</div>
        </a>
      )}

      {/* Primary Section Links + Dynamic Report Chapters */}
      <nav
        aria-label={lang === 'zh' ? '侧边主导航' : 'Primary sidebar navigation'}
        className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1"
      >
        {sections.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          const showSubChapters =
            sec.id === 'report' && !isCollapsed && activeSection === 'report' && reportChapters.length > 0;

          return (
            <div key={sec.id}>
              <a
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(sec.id);
                }}
                title={isCollapsed ? sec.label : undefined}
                aria-current={isActive ? 'location' : undefined}
                className={`group flex items-center gap-2.5 px-2.5 py-2 text-[14px] border-l-2 transition-colors duration-150 ${
                  isCollapsed ? 'justify-center px-0 border-l-0' : ''
                } ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] font-semibold'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{sec.label}</span>}
              </a>

              {showSubChapters && (
                <div className="mt-1 ml-4 pl-3 border-l border-[var(--border-hairline)] space-y-1">
                  {reportChapters.map((ch) => {
                    const subActive = activeReportSection === ch.id;
                    return (
                      <a
                        key={ch.id}
                        href={`#${ch.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(ch.id);
                        }}
                        className={`block py-1 text-[13px] leading-snug transition-colors duration-150 ${
                          subActive
                            ? 'text-[var(--accent-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {ch.title}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Theme / Language / GitHub Controls */}
      <div className="p-3 border-t border-[var(--border-hairline)] space-y-2.5 shrink-0">
        {!isCollapsed ? (
          <>
            {/* Theme Switcher */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-[var(--ink-muted)]">{t.sidebar.themeLabel}</span>
              <div
                role="group"
                aria-label={t.sidebar.themeLabel}
                className="inline-flex border border-[var(--border-strong)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)]"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  {t.sidebar.themeDark}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  {t.sidebar.themeLight}
                </button>
              </div>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-[var(--ink-muted)]">
                {lang === 'zh' ? '语言' : 'Language'}
              </span>
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex border border-[var(--border-strong)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)]"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('zh')}
                  aria-pressed={lang === 'zh'}
                  className={`px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                    lang === 'zh'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <a
              href={githubRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-2.5 py-1.5 text-[13px] text-[var(--ink-secondary)] hover:text-[var(--accent-primary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] transition-colors duration-150"
            >
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                {t.githubRepoLink}
              </span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? t.sidebar.themeLight : t.sidebar.themeDark}
              aria-label={t.sidebar.themeLabel}
              className="p-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] transition-colors duration-150 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onChangeLang(lang === 'zh' ? 'en' : 'zh')}
              title={lang === 'zh' ? 'Switch to English' : '切换为中文'}
              className="w-9 py-1 text-[12px] font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] transition-colors duration-150 cursor-pointer"
            >
              {lang === 'zh' ? 'EN' : '中'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-[var(--bg-sidebar)] border-r border-[var(--border-hairline)] transition-[width] duration-200 ease-out z-30 ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        {renderNavBody(collapsed, false)}
      </aside>

      {/* Mobile & Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--bg-sidebar)]/95 backdrop-blur-xs border-b border-[var(--border-hairline)]">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSetMobileOpen(true)}
              aria-label={t.sidebar.openMenu}
              aria-expanded={mobileOpen}
              className="p-1.5 -ml-1.5 text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="#overview"
              className="font-editorial text-[18px] font-bold tracking-tight text-[var(--ink-primary)] truncate"
            >
              {t.brand}
            </a>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#overview"
              className="px-2 py-1 text-[13px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-primary)] tabular-nums"
            >
              {p50Days.toLocaleString(locale)} {t.daysUnit}
            </a>

            <button
              type="button"
              onClick={() => onChangeTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={t.sidebar.themeLabel}
              className="p-1.5 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onChangeLang(lang === 'zh' ? 'en' : 'zh')}
              className="px-2 py-1 text-[12.5px] font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer"
            >
              {lang === 'zh' ? 'EN' : '中文'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={() => onSetMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full bg-[var(--bg-sidebar)] border-r border-[var(--border-strong)] shadow-2xl z-10">
            {renderNavBody(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
