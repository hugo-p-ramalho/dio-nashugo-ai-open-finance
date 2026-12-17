import { DATA_START, REFERENCE_DATE } from "./data";
import { formatDateBR, formatDateShort } from "./money";

export interface Period {
  start: string;
  end: string;
  label: string;
}

export const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const MONTH_NAMES_NORM = MONTH_NAMES.map((m) => m.replace("ç", "c"));
const MONTH_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);

export function addDays(iso: string, n: number): string {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

const REF = toDate(REFERENCE_DATE);
const REF_Y = REF.getUTCFullYear();
const REF_M = REF.getUTCMonth();

function monthBounds(year: number, month: number): { start: string; end: string } {
  return {
    start: toIso(new Date(Date.UTC(year, month, 1))),
    end: toIso(new Date(Date.UTC(year, month + 1, 0))),
  };
}

function monthPeriod(year: number, month: number): Period {
  const d = new Date(Date.UTC(year, month, 1));
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const { start, end } = monthBounds(y, m);
  const name = MONTH_NAMES[m] ?? "";
  if (end > REFERENCE_DATE && start <= REFERENCE_DATE) {
    return {
      start,
      end: REFERENCE_DATE,
      label: `${name}/${y} (até ${formatDateShort(REFERENCE_DATE)})`,
    };
  }
  return { start, end, label: `${name}/${y}` };
}

export const currentMonth = (): Period => monthPeriod(REF_Y, REF_M);
export const lastMonth = (): Period => monthPeriod(REF_Y, REF_M - 1);

export function lastMonths(n: number): Period {
  const first = monthPeriod(REF_Y, REF_M - (n - 1));
  return {
    start: first.start,
    end: REFERENCE_DATE,
    label: `últimos ${n} meses (${formatDateBR(first.start)} a ${formatDateBR(REFERENCE_DATE)})`,
  };
}

export function lastDays(n: number): Period {
  const start = addDays(REFERENCE_DATE, -(n - 1));
  return {
    start,
    end: REFERENCE_DATE,
    label: `últimos ${n} dias (${formatDateBR(start)} a ${formatDateBR(REFERENCE_DATE)})`,
  };
}

export function allData(): Period {
  return {
    start: DATA_START,
    end: REFERENCE_DATE,
    label: `todo o período da amostra (${formatDateBR(DATA_START)} a ${formatDateBR(REFERENCE_DATE)})`,
  };
}

export function monthKeyLabel(key: string): string {
  const [y, m] = key.split("-");
  const idx = Number(m) - 1;
  return `${MONTH_SHORT[idx] ?? ""}/${(y ?? "").slice(2)}`;
}

export function inPeriod(date: string, p: Period): boolean {
  return date >= p.start && date <= p.end;
}

/** A amostra cobre de DATA_START até REFERENCE_DATE. */
export function overlapsData(p: Period): boolean {
  return p.end >= DATA_START && p.start <= REFERENCE_DATE;
}

const NUMBER_WORDS: Record<string, number> = {
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  quinze: 15,
  trinta: 30,
};

export function parseNumberWord(raw: string | undefined): number | null {
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return Number(raw);
  return NUMBER_WORDS[raw] ?? null;
}

const NUM = "(\\d{1,3}|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|trinta)";

/** Reconhece um período em texto já normalizado (minúsculas, sem acentos). */
export function parsePeriod(n: string): Period | null {
  const days = n.match(new RegExp(`ultimos ${NUM} dias`));
  if (days) {
    const v = parseNumberWord(days[1]);
    if (v && v > 0) return lastDays(v);
  }
  const months = n.match(new RegExp(`ultimos ${NUM} meses`));
  if (months) {
    const v = parseNumberWord(months[1]);
    if (v && v > 0) return lastMonths(v);
  }
  if (/\bhoje\b/.test(n)) {
    return { start: REFERENCE_DATE, end: REFERENCE_DATE, label: `hoje (${formatDateBR(REFERENCE_DATE)})` };
  }
  if (/\bontem\b/.test(n)) {
    const d = addDays(REFERENCE_DATE, -1);
    return { start: d, end: d, label: `ontem (${formatDateBR(d)})` };
  }
  const weekday = (REF.getUTCDay() + 6) % 7; // segunda = 0
  const monday = addDays(REFERENCE_DATE, -weekday);
  if (/semana passada|ultima semana/.test(n)) {
    const start = addDays(monday, -7);
    const end = addDays(monday, -1);
    return { start, end, label: `semana passada (${formatDateBR(start)} a ${formatDateBR(end)})` };
  }
  if (/(esta|essa|nesta|nessa) semana|semana atual/.test(n)) {
    return {
      start: monday,
      end: REFERENCE_DATE,
      label: `esta semana (${formatDateBR(monday)} a ${formatDateBR(REFERENCE_DATE)})`,
    };
  }
  if (/mes passado|ultimo mes|mes anterior/.test(n)) return lastMonth();
  if (/(este|esse|neste|nesse) mes|mes atual|\bdo mes\b|\bno mes\b/.test(n)) return currentMonth();
  for (let i = 0; i < MONTH_NAMES_NORM.length; i += 1) {
    const name = MONTH_NAMES_NORM[i];
    if (name && new RegExp(`\\b${name}\\b`).test(n)) {
      const yearMatch = n.match(/\b(20\d{2})\b/);
      const year = yearMatch ? Number(yearMatch[1]) : REF_Y;
      return monthPeriod(year, i);
    }
  }
  if (/(este|esse|neste|nesse) ano|ano atual|\b2026\b/.test(n)) {
    return {
      start: `${REF_Y}-01-01`,
      end: REFERENCE_DATE,
      label: `${REF_Y} (até ${formatDateBR(REFERENCE_DATE)})`,
    };
  }
  return null;
}