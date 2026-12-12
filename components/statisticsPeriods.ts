export type Period = { year: number; start: number; end: number };

const dateKey = (date: Date) => Number(date.toISOString().slice(0, 10).replaceAll('-', ''));

export function tablePeriods(years: number[], asOf: string, rolling: boolean): Period[] {
    // End at the latest source snapshot so missing days never count as zero.
    const [, month, day] = asOf.split('-').map(Number);
    const cutoff = Number(asOf.replaceAll('-', ''));
    // Clamp 29 February to the last day of February in non-leap years.
    const anniversary = (year: number) => new Date(Date.UTC(year, month - 1,
        Math.min(day, new Date(Date.UTC(year, month, 0)).getUTCDate())));

    return [...years].reverse().map(year => {
        if (!rolling) return { year, start: year * 10000 + 101, end: year * 10000 + 1231 };
        const start = anniversary(year - 1);
        start.setUTCDate(start.getUTCDate() + 1);
        return { year, start: dateKey(start), end: dateKey(anniversary(year)) };
    }).filter(period => period.start >= 20210701 && period.end <= cutoff);
}
