// components/CategoryHeader.js
//
// PRESENTATIONAL ONLY. Receives all text as props. Has no awareness of the
// category catalog and constructs no SEO strings. The h1 string must come
// from `resolveSEO()` via the SEO contract pipeline; passing anything else
// is a contract violation and throws at render time.
//
// Do not add fallbacks here. The contract is the source of truth.

import Link from 'next/link';
import styles from '../styles/CategoryHeader.module.css';
import { trackEvent } from '../lib/trackEvent';

const DEFAULT_HD_LINKS = [{ text: 'HD Editions for big screens & recordings', href: '/hd' }];

// `hdLinks` optionally replaces the default HD link for a category (e.g. a
// seasonal pitch). Each entry is { text, href }; clicks log cat_header_hd_click.
export default function CategoryHeader({ h1, eyebrow, description, featuredImageUrl, hdLinks, slug }) {
  if (typeof h1 !== 'string' || h1.length === 0) {
    throw new Error('CategoryHeader: `h1` prop is required (must come from resolveSEO).');
  }
  if (typeof eyebrow !== 'string' || eyebrow.length === 0) {
    throw new Error('CategoryHeader: `eyebrow` prop is required.');
  }

  return (
    <div className={styles.header}>
      <div className={styles.text}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <h1 className={styles.title}>{h1}</h1>
        <div className={styles.priceChip}>Free downloads · HD editions from $4.99</div>
        {description && <p className={styles.description}>{description}</p>}
        <div className={styles.linkRow}>
          {(hdLinks || DEFAULT_HD_LINKS).map((l, i) => (
            <Link
              key={l.href + i}
              href={l.href}
              className={styles.hdLink}
              onClick={() => trackEvent('cat_header_hd_click', `link_${i + 1}`, slug)}
            >
              {l.text} →
            </Link>
          ))}
          <Link href="/branded-backgrounds" className={styles.licensingLink}>
            Branded Backgrounds for Brands →
          </Link>
        </div>
      </div>
      {featuredImageUrl && (
        <img
          src={featuredImageUrl}
          alt=""
          className={styles.featured}
          loading="lazy"
        />
      )}
    </div>
  );
}
