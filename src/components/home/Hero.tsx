import { Link } from '@tanstack/react-router'
import { ArrowRight, QrCode } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ResponsiveModal } from '@/components/ResponsiveModal'
import { Input } from '@/components/ui/input'

import { Landscape } from './Landscape'

const QR = lazy(async () => ({
  default: (await import('@/components/dashboard/links/QRCode')).LinkQRCode,
}))

function parseAddress(text: string) {
  try {
    return new URL(text)
  } catch {
    return null
  }
}

function LocalQR() {
  const { t } = useTranslation()
  const [value, setValue] = useState('')
  const text = value.trim()
  const url = parseAddress(text)
  const valid =
    url &&
    ['http:', 'https:'].includes(url.protocol) &&
    !url.username &&
    !url.password &&
    url.href.length <= 1000
  return (
    <div className="grid gap-4 px-1 py-2">
      <Input
        type="url"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        placeholder="https://example.com"
        aria-label={t('home.campus.address')}
        aria-invalid={Boolean(text && !valid)}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {text && !valid && (
        <p role="alert" className="text-sm text-destructive">
          {t('home.campus.invalid')}
        </p>
      )}
      {valid && (
        <Suspense
          fallback={
            <QrCode aria-hidden="true" className="mx-auto size-12 motion-safe:animate-pulse" />
          }
        >
          <QR key={url.href} data={url.href} downloadName="aLink-QR" />
        </Suspense>
      )}
    </div>
  )
}

export function HomeHero() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <section className="campus-hero">
      <div className="campus-copy">
        <p className="campus-label" aria-hidden="true">
          <span />
          CAMPUS LINKS
          <span />
        </p>
        <h1>
          {t('home.campus.first')}{' '}
          <span>
            {t('home.campus.second')}
            <svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none">
              <path d="M3 12Q136 -6 295 9Q301 11 296 14Q152 6 5 17Z" fill="currentColor" />
            </svg>
          </span>
        </h1>
        <p className="campus-description">{t('home.campus.detail')}</p>
        <div className="campus-actions">
          <Link className="campus-action" to="/dashboard/links">
            {t('home.campus.manage')}
            <ArrowRight aria-hidden="true" size={19} />
          </Link>
          <ResponsiveModal
            open={open}
            onOpenChange={setOpen}
            title={t('home.campus.qr')}
            description={t('home.campus.note')}
            trigger={
              <button type="button" className="campus-action campus-qr">
                <QrCode aria-hidden="true" size={19} />
                {t('home.campus.qr')}
              </button>
            }
          >
            {open && <LocalQR />}
          </ResponsiveModal>
        </div>
      </div>
      <Landscape />
    </section>
  )
}
