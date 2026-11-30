export interface TableBadge {
  label: string;
  href: string | null;
}

const TABLE_ANCHOR_MAP: Record<string, string> = {
  'A-1': '/tables/constants-gases-solids/#table-a-1',
  'A-2': '/tables/constants-gases-solids/#table-a-2a',
  'A-2A': '/tables/constants-gases-solids/#table-a-2a',
  'A-2B': '/tables/constants-gases-solids/#table-a-2b',
  'A-2C': '/tables/constants-gases-solids/#table-a-2c',
  'A-3': '/tables/constants-gases-solids/#table-a-3a',
  'A-3A': '/tables/constants-gases-solids/#table-a-3a',
  'A-3B': '/tables/constants-gases-solids/#table-a-3b',
  'A-4': '/tables/water-properties/#table-a-4',
  'A-5': '/tables/water-properties/#table-a-5',
  'A-6': '/tables/water-properties/#table-a-6',
  'A-7': '/tables/water-properties/#table-a-7',
  'A-8': '/tables/water-properties/#table-a-8',
  'A-9': '/tables/water-properties/#fig-a-9',
  'A-10': '/tables/water-properties/#fig-a-10',
  'A-11': '/tables/refrigerant-r134a/#table-a-11',
  'A-12': '/tables/refrigerant-r134a/#table-a-12',
  'A-13': '/tables/refrigerant-r134a/#table-a-13',
  'A-14': '/tables/refrigerant-r134a/#fig-a-14',
  'A-15': '/tables/refrigerant-r134a/#fig-a-15',
  'A-15A': '/tables/refrigerant-r134a/#fig-a-15',
  'A-15B': '/tables/refrigerant-r134a/#fig-a-15',
  'A-16': '/tables/constants-gases-solids/#table-a-16',
  'A-17': '/tables/ideal-gas-tables/#table-a-17',
  'A-18': '/tables/ideal-gas-tables/#table-a-18',
  'A-19': '/tables/ideal-gas-tables/#table-a-19',
  'A-20': '/tables/ideal-gas-tables/#table-a-20',
  'A-21': '/tables/ideal-gas-tables/#table-a-21',
  'A-22': '/tables/ideal-gas-tables/#table-a-22',
  'A-23': '/tables/ideal-gas-tables/#table-a-23',
  'A-24': '/tables/ideal-gas-tables/#table-a-24',
  'A-25': '/tables/ideal-gas-tables/#table-a-25',
  'A-1E': '/tables/constants-gases-solids/#table-a-1e',
  'A-2E': '/tables/constants-gases-solids/#table-a-2e',
};

function normalizeTableCode(rawCode: string): string {
  return rawCode.replace(/–/g, '-').trim().toUpperCase();
}

function formatBadgeLabel(code: string, isFig: boolean): string {
  const pretty = code.replace(/([A-Z])$/, (m, ch) => (ch === 'E' ? 'E' : ch.toLowerCase()));
  return isFig ? `Fig. ${pretty}` : `Table ${pretty}`;
}

export function resolveTableHref(rawCode: string, baseUrl = '/thermo1-notes'): string | null {
  const key = normalizeTableCode(rawCode);
  const rel = TABLE_ANCHOR_MAP[key];
  if (!rel) return null;
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `${cleanBase}${rel}`;
}

/**
 * Parses an ExerciseCard `tables` attribute (e.g. "Tables A-4, A-5, A-6" or
 * "Tables A-11..A-13" or "Tables A-1, A-6 & Fig. A-15") into clickable badge descriptors.
 */
export function parseTableBadges(tables: string, baseUrl = '/thermo1-notes'): TableBadge[] {
  const raw = (tables || '').trim();
  if (!raw) return [];

  const tokens: TableBadge[] = [];
  const seen = new Set<string>();

  // Match ranges like "A-4..A-6" or "A-11..A-13" or single codes like "Fig. A-15", "Table A-2a", "A-1E"
  const tokenRe = /(?:(Fig\.?|Figure)\s*)?(A[–-]\d+[a-zA-Z]?)(?:\s*\.\.\s*(A[–-]\d+[a-zA-Z]?))?/gi;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(raw)) !== null) {
    const isFig = Boolean(match[1]);
    const startCode = normalizeTableCode(match[2]);
    const endCode = match[3] ? normalizeTableCode(match[3]) : null;

    if (endCode) {
      const mStart = /^A-(\d+)$/.exec(startCode);
      const mEnd = /^A-(\d+)$/.exec(endCode);
      if (mStart && mEnd) {
        const s = Number(mStart[1]);
        const e = Number(mEnd[1]);
        if (s <= e && e - s <= 12) {
          for (let n = s; n <= e; n++) {
            const code = `A-${n}`;
            const href = resolveTableHref(code, baseUrl);
            if (!seen.has(code)) {
              seen.add(code);
              tokens.push({ label: formatBadgeLabel(code, isFig || n === 9 || n === 10 || n === 14 || n === 15), href });
            }
          }
          continue;
        }
      }
    }

    const href = resolveTableHref(startCode, baseUrl);
    if (!seen.has(startCode)) {
      seen.add(startCode);
      tokens.push({ label: formatBadgeLabel(startCode, isFig), href });
    }
  }

  // Keep non-Appendix table references (e.g. "Table 3-4") as plain unlinked badges if present
  const nonAppendix = raw.match(/Table\s+\d+-\d+/gi) || [];
  for (const extra of nonAppendix) {
    if (!seen.has(extra)) {
      seen.add(extra);
      tokens.push({ label: extra, href: null });
    }
  }

  if (tokens.length === 0) {
    return [{ label: raw, href: null }];
  }

  return tokens;
}
