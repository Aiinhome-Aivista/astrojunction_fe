import React from 'react';
import type { Crumb, FaqItem } from '../../seo/site';
import type { RelatedLink, TextSection, TextTable } from '../../seo/content';

export type Theme = 'dark' | 'light';

/** Shared class helpers so every public SEO page matches the existing gold/ink design system. */
export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
export const panel = (t: Theme) =>
  t === 'dark' ? 'bg-[#141418]/80 border-[#2A2A2E] text-[#E5E1D8]' : 'bg-white/80 border-[#E5E1D8] text-[#0D0D0F]';
export const muted = (t: Theme) => (t === 'dark' ? 'text-[#9E9A90]' : 'text-gray-600');
export const heading = (t: Theme) => (t === 'dark' ? 'text-[#F0ECE1]' : 'text-[#0D0D0F]');
export const inputCls = (t: Theme) =>
  cx(
    'w-full min-h-[44px] rounded-lg border px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#C9A050]',
    t === 'dark' ? 'bg-[#0D0D0F] border-[#2A2A2E] text-[#E5E1D8]' : 'bg-white border-gray-300 text-[#0D0D0F]',
  );
export const goldButton =
  'inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#C9A050] text-[#0D0D0F] font-bold text-sm hover:bg-[#D4AF37] disabled:opacity-60 disabled:cursor-not-allowed transition-colors';

export const Breadcrumbs: React.FC<{ crumbs: Crumb[]; theme: Theme }> = ({ crumbs, theme }) => (
  <nav aria-label="Breadcrumb" className={cx('text-sm mb-4', muted(theme))}>
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {crumbs.map((c, i) => (
        <li key={c.path + i} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {i === crumbs.length - 1 ? (
            <span aria-current="page" className={heading(theme)}>{c.name}</span>
          ) : (
            <a href={c.path} className="underline decoration-[#C9A050]/50 hover:text-[#C9A050]">{c.name}</a>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

export const DataTable: React.FC<{ table: TextTable; theme: Theme }> = ({ table, theme }) => (
  <div className="overflow-x-auto mb-4">
    <table className="w-full text-sm border-collapse">
      <caption className="sr-only">{table.caption}</caption>
      <thead>
        <tr className={cx('text-left border-b-2', theme === 'dark' ? 'border-[#C9A050]/40' : 'border-[#C9A050]/60')}>
          {table.headers.map((h) => <th key={h} scope="col" className={cx('py-2 pr-4 font-semibold', heading(theme))}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((r) => (
          <tr key={r[0]} className={cx('border-b align-top', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-200')}>
            {r.map((c, i) => (i === 0
              ? <th key={i} scope="row" className="py-2 pr-4 text-left font-semibold text-[#C9A050]">{c}</th>
              : <td key={i} className={cx('py-2 pr-4', muted(theme))}>{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const SectionBlock: React.FC<{ section: TextSection; theme: Theme }> = ({ section, theme }) => (
  <section className="mb-8">
    <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>{section.h2}</h2>
    {section.paragraphs?.map((p) => (
      <p key={p.slice(0, 40)} className={cx('leading-relaxed mb-3', muted(theme))}>{p}</p>
    ))}
    {section.table && <DataTable table={section.table} theme={theme} />}
    {section.items && (
      <ul className={cx('list-disc pl-6 mb-3 space-y-1', muted(theme))}>
        {section.items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    )}
    {section.subsections?.map((s) => (
      <div key={s.h3} className="mt-4">
        <h3 className={cx('text-lg font-semibold mb-1', heading(theme))}>{s.h3}</h3>
        {s.paragraphs.map((p) => <p key={p.slice(0, 40)} className={cx('leading-relaxed', muted(theme))}>{p}</p>)}
      </div>
    ))}
  </section>
);

/** FAQ answers are always visible (no collapsed content) so markup matches what users can read. */
export const FaqList: React.FC<{ items: FaqItem[]; theme: Theme; title?: string }> = ({ items, theme, title = 'Frequently asked questions' }) => (
  <section className="mb-8" aria-labelledby="faq-heading">
    <h2 id="faq-heading" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>{title}</h2>
    <div className="space-y-4">
      {items.map((f) => (
        <div key={f.q} className={cx('rounded-xl border p-4', panel(theme))}>
          <h3 className={cx('font-semibold mb-1', heading(theme))}>{f.q}</h3>
          <p className={cx('leading-relaxed', muted(theme))}>{f.a}</p>
        </div>
      ))}
    </div>
  </section>
);

export const RelatedLinks: React.FC<{ links: RelatedLink[]; theme: Theme }> = ({ links, theme }) => (
  <nav aria-label="Related pages" className="mb-8">
    <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Related pages</h2>
    <ul className="grid gap-3 sm:grid-cols-3">
      {links.map((l) => (
        <li key={l.path} className={cx('rounded-xl border p-4', panel(theme))}>
          <a href={l.path} className="font-semibold text-[#C9A050] hover:underline">{l.label}</a>
          <p className={cx('text-sm mt-1', muted(theme))}>{l.blurb}</p>
        </li>
      ))}
    </ul>
  </nav>
);

export const ConsultCta: React.FC<{ heading: string; text: string; theme: Theme }> = ({ heading: h, text, theme }) => (
  <section className={cx('rounded-2xl border p-6 mb-8 text-center', panel(theme))}>
    <h2 className={cx('text-2xl font-serif font-bold mb-2', heading(theme))}>{h}</h2>
    <p className={cx('mb-4 max-w-2xl mx-auto', muted(theme))}>{text}</p>
    <a href="/consultations" className={goldButton}>Consult an astrologer</a>
  </section>
);

export const Disclaimer: React.FC<{ theme: Theme }> = ({ theme }) => (
  <p className={cx('text-xs mt-2 mb-8', muted(theme))}>
    Astrology offers traditional interpretations for reflection and guidance. It is not a substitute for medical, legal,
    financial or relationship advice, and no result on this page is a guarantee.
  </p>
);
