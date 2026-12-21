import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { APP_CONFIG } from '#shared/config/app'
import { SwitchLanguage } from '@/components/SwitchLanguage'
import { SwitchTheme } from '@/components/SwitchTheme'

import '@/styles/campus.css'

export function HomeLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="campus flex min-h-svh flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-50 -translate-y-24 bg-background p-3 focus:translate-y-0"
      >
        {t('layouts.links.skip_to_content')}
      </a>
      <header className="campus-bar pt-[env(safe-area-inset-top)]">
        <Link
          to="/"
          aria-label={t('layouts.links.home_aria_label')}
          className="flex items-center gap-2 text-2xl font-bold tracking-tight"
        >
          <svg aria-hidden="true" width="38" height="38" viewBox="0 0 40 40" fill="none">
            <path d="M3 9Q13 7 19 14V33Q13 27 3 28Z" fill="var(--primary)" />
            <path d="M22 14Q29 7 37 9V28Q28 27 22 33Z" fill="#58b5a0" />
            <path d="M20 11Q21 3 30 2Q28 10 20 11" fill="#ed9a41" />
          </svg>
          {APP_CONFIG.title}
        </Link>
        <nav
          aria-label={t('layouts.links.resources_aria_label')}
          className="flex items-center gap-1"
        >
          <a
            className="campus-text-link mr-4 hidden sm:inline-flex"
            href={APP_CONFIG.documentation}
            rel="noreferrer"
            target="_blank"
          >
            {t('layouts.links.documentation')} <ArrowUpRight aria-hidden="true" size={15} />
          </a>
          <SwitchLanguage />
          <SwitchTheme />
        </nav>
      </header>
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        {children}
      </main>
      <footer className="campus-bar pb-[env(safe-area-inset-bottom)] text-xs">
        <span>© aLink</span>
        <div className="flex items-center gap-4">
          <a
            className="campus-text-link sm:hidden"
            href={APP_CONFIG.documentation}
            rel="noreferrer"
            target="_blank"
          >
            {t('layouts.links.documentation')}
          </a>
          <a className="campus-text-link" href="/_docs/scalar">
            {t('layouts.links.api_reference')}
          </a>
          <a
            className="campus-text-link"
            href="https://github.com/miantiao-me/Sink"
            rel="noreferrer"
            target="_blank"
          >
            Sink <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </div>
      </footer>
    </div>
  )
}
