import React, { useMemo, useState } from 'react';
import { tablePeriods } from './statisticsPeriods';
import statistics from '../data/permitStatistics.json';
import LanguageSwitch from './LanguageSwitch';
import { VerhuurRadarIcon } from './Icons';
import { language, locale, t } from '../language';

type AreaRow = {
    buurt: string;
    buurtCode: string;
    wijk: string;
    wijkCode: string;
    stadsdeel: string;
    counts: Record<string, number>;
};

type WijkRow = {
    code: string;
    name: string;
    district: string;
    counts: Record<string, number>;
    buurten: AreaRow[];
};

const years = statistics.years;
const latestCompleteYear = Math.max(...years.filter(year => year < Number(statistics.asOf.slice(0, 4))));
const previousYear = latestCompleteYear - 1;

function groupWijken(rows: AreaRow[], columns: number[]) {
    const byCode = new Map<string, WijkRow>();
    for (const buurt of rows) {
        let wijk = byCode.get(buurt.wijkCode);
        if (!wijk) {
            wijk = {
                code: buurt.wijkCode,
                name: buurt.wijk,
                district: buurt.stadsdeel,
                counts: Object.fromEntries(columns.map(year => [String(year), 0])),
                buurten: [],
            };
            byCode.set(wijk.code, wijk);
        }
        wijk.buurten.push(buurt);
        for (const year of columns) wijk.counts[year] += buurt.counts[year] ?? 0;
    }
    return [...byCode.values()].filter(wijk => columns.some(year => wijk.counts[year] > 0));
}

const wijken = groupWijken(statistics.rows, years);
const dateLabel = (key: number) => String(key).replace(/^(\d{4})(\d{2})(\d{2})$/, '$3-$2-$1');

const StatisticsPage: React.FC = () => {
    const [rolling, setRolling] = useState(false);
    const [selectedYear, setSortYear] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [collapsed, setCollapsed] = useState(new Set<string>());
    const [expanded, setExpanded] = useState<string | null>(null);
    const [perThousand, setPerThousand] = useState(false);
    const housingStock = statistics.housingStock as Record<string, Record<string, number>>;
    const rate = (code: string, count: number, year: number): number | null => {
        const homes = housingStock[code]?.[year];
        return homes > 0 ? count / homes * 1000 : null;
    };

    const periods = useMemo(() => tablePeriods(years, statistics.asOf, rolling), [rolling]);
    const sortYear = selectedYear ?? periods[0].year;
    const tableRows = useMemo(() => {
        if (!rolling) return groupWijken(statistics.rows, periods.map(p => p.year));
        const rows = statistics.rows.map(row => ({
            ...row,
            counts: Object.fromEntries(periods.map(({ year, start, end }) =>
                [year, row.days.filter(day => day >= start && day <= end).length])),
        }));
        return groupWijken(rows, periods.map(p => p.year));
    }, [periods, rolling]);

    const query = search.trim().toLowerCase();
    const visible = tableRows.flatMap(wijk => {
        const matches = ['Amsterdam', wijk.name, wijk.district, wijk.code]
            .some(value => value.toLowerCase().includes(query));
        const buurten = matches ? wijk.buurten : wijk.buurten.filter(buurt =>
            [buurt.buurt, buurt.buurtCode].some(value => value.toLowerCase().includes(query)));
        if (!buurten.length) return [];
        return [{ ...wijk, buurten, matches, open: matches ? expanded === wijk.code : !collapsed.has(wijk.code) }];
    }).sort((a, b) => {
        const aValue = perThousand ? rate(a.code, a.counts[sortYear], sortYear) ?? -1 : a.counts[sortYear];
        const bValue = perThousand ? rate(b.code, b.counts[sortYear], sortYear) ?? -1 : b.counts[sortYear];
        return bValue - aValue || a.name.localeCompare(b.name, locale);
    });
    const toggle = (wijk: typeof visible[number]) => {
        if (wijk.matches) {
            setExpanded(expanded === wijk.code ? null : wijk.code);
        } else {
            const next = new Set(collapsed);
            if (next.has(wijk.code)) next.delete(wijk.code);
            else next.add(wijk.code);
            setCollapsed(next);
        }
    };

    const comparable = wijken.filter(wijk => wijk.counts[latestCompleteYear] > 0 || wijk.counts[previousYear] > 0);
    const leader = [...comparable].sort((a, b) => b.counts[latestCompleteYear] - a.counts[latestCompleteYear])[0];
    const rising = [...comparable].sort((a, b) =>
        (b.counts[latestCompleteYear] - b.counts[previousYear]) -
        (a.counts[latestCompleteYear] - a.counts[previousYear])
    )[0];
    const falling = [...comparable].sort((a, b) =>
        (a.counts[latestCompleteYear] - a.counts[previousYear]) -
        (b.counts[latestCompleteYear] - b.counts[previousYear])
    )[0];

    const fmt = (value: number) => value.toLocaleString(locale);
    const change = (wijk: WijkRow) => wijk.counts[latestCompleteYear] - wijk.counts[previousYear];
    const cityCount = statistics.coverage[String(latestCompleteYear) as keyof typeof statistics.coverage].sourceRecords;
    const previousCityCount = statistics.coverage[String(previousYear) as keyof typeof statistics.coverage].sourceRecords;
    const cityChange = cityCount - previousCityCount;
    const omittedByYear = years.map(year => {
        const coverage = statistics.coverage[String(year) as keyof typeof statistics.coverage];
        return { year, missing: coverage.sourceRecords - coverage.located };
    }).filter(item => item.missing > 0);
    const formatCell = (count: number, code: string, year: number) => {
        if (!perThousand) return fmt(count);
        const value = rate(code, count, year);
        return value === null ? '—' : value.toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    };
    const displayPeriods = [...periods].sort((a, b) => Number(b.year === sortYear) - Number(a.year === sortYear));
    const periodLabel = ({ year, start, end }: typeof periods[number]) =>
        rolling ? `${dateLabel(start)} – ${dateLabel(end)}` : String(year);
    const cityChangeLabel = `${cityChange >= 0 ? '+' : ''}${fmt(cityChange)} (${cityChange >= 0 ? '+' : ''}${(cityChange / previousCityCount * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}%)`;

    return (
        <main className="min-h-[100dvh] px-4 pb-16 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <header className="flex items-center justify-between gap-4 border-b border-[#17304d]/10 py-5">
                    <a href={`/?lang=${language}`} className="flex items-center gap-2 font-bold text-xl text-slate-900 hover:text-red-600" aria-label={t('Terug naar VerhuurBuur', 'Back to VerhuurBuur')}>
                        <VerhuurRadarIcon className="h-8 w-8" />
                        <span>Verhuur<span className="text-red-600">Buur</span></span>
                    </a>
                    <LanguageSwitch />
                </header>

                <div className="pt-7 sm:pt-10">
                    <a href={`/?lang=${language}`} className="text-sm font-semibold text-slate-600 hover:text-red-600">← {t('Terug naar de kaart', 'Back to the map')}</a>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-[#d75c2e]/40 bg-[#fff8ef] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#b84d26]">{t('Cijfers & inzicht', 'Figures & insight')}</span>
                        <span className="text-xs font-medium text-slate-600">{t(`Gegevens t/m ${statistics.asOf}`, `Data through ${statistics.asOf}`)}</span>
                    </div>
                    <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">{t('Vakantieverhuur per wijk', 'Holiday rental permits by neighbourhood')}</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                        {t('Hoeveel publicaties over verleende vakantieverhuurvergunningen vallen in elk jaar? Bekijk de cijfers per wijk en klap een wijk open voor de buurten.',
                            'How many notices of granted holiday rental permits fall in each year? Explore the figures by neighbourhood and expand one to see its smaller areas.')}
                    </p>
                    <a href="#wijktabel" className="mt-4 inline-flex text-sm font-bold text-[#b84d26] underline decoration-[#d75c2e]/40 underline-offset-4 hover:decoration-[#d75c2e]">{t('Bekijk de wijktabel ↓', 'Explore the area table ↓')}</a>
                </div>

                <section className="mt-7 rounded-2xl border border-[#17304d] bg-[#17304d] p-5 text-[#fffcf7] sm:p-7" aria-label={t('Amsterdam totaal', 'Amsterdam total')}>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f5c4a8]">{t(`Amsterdam in ${latestCompleteYear}`, `Amsterdam in ${latestCompleteYear}`)}</p>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <strong className="text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">{fmt(cityCount)}</strong>
                            <span className="max-w-44 text-sm leading-5 text-[#f8f3e8]">{t('publicaties over verleende vergunningen', 'notices of granted permits')}</span>
                        </div>
                        <div className="border-l-2 border-[#d75c2e] pl-3">
                            <p className="text-2xl font-bold tabular-nums">{cityChangeLabel}</p>
                            <p className="text-xs text-[#f8f3e8]">{t(`ten opzichte van ${previousYear}`, `compared with ${previousYear}`)}</p>
                        </div>
                    </div>
                </section>

                <section aria-label={t('In het kort', 'At a glance')} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                        { label: t(`Meeste in ${latestCompleteYear}`, `Most in ${latestCompleteYear}`), wijk: leader, detail: leader ? fmt(leader.counts[latestCompleteYear]) : '—' },
                        { label: t(`Grootste stijging t.o.v. ${previousYear}`, `Largest increase vs ${previousYear}`), wijk: rising, detail: rising ? `+${fmt(change(rising))}` : '—' },
                        { label: t(`Grootste daling t.o.v. ${previousYear}`, `Largest decrease vs ${previousYear}`), wijk: falling, detail: falling ? fmt(change(falling)) : '—' },
                    ].map((item, index) => (
                        <div key={item.label} className={`rounded-xl border border-slate-200 bg-[#fffcf7] px-4 py-4 sm:p-5 ${index === 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
                            <p className="text-[11px] font-bold uppercase leading-4 tracking-wide text-slate-600">{item.label}</p>
                            <p className="mt-2 text-base font-bold leading-5 text-slate-900 sm:text-lg">{item.wijk?.name ?? '—'}</p>
                            <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">{item.wijk?.district} · <strong className="font-bold text-[#b84d26]">{item.detail}</strong> {t('publicaties', 'notices')}</p>
                        </div>
                    ))}
                </section>

                <section id="wijktabel" className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-[#fffcf7]" aria-labelledby="wijktabel-titel">
                    <div className="border-b border-slate-200 p-4 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#b84d26]">{t('Per gebied', 'By area')}</p>
                                <h2 id="wijktabel-titel" className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{t('Cijfers per wijk', 'Figures by neighbourhood')}</h2>
                                <p className="mt-1 text-sm text-slate-600">{t('Klik op een kolom om te sorteren. Open een wijk voor de buurten.', 'Select a column to sort. Open an area to see its smaller areas.')}</p>
                            </div>
                            <span className="text-xs font-semibold text-[#b84d26]">{t('Gegevens t/m', 'Data through')} {dateLabel(Number(statistics.asOf.replaceAll('-', '')))}</span>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold text-[#17304d]">
                            <label className="grid grow gap-1 sm:grow-0">
                                {t('Vergelijk', 'Compare')}
                                <select value={rolling ? 'rolling' : 'calendar'} onChange={event => {
                                    setRolling(event.target.value === 'rolling');
                                    setSortYear(null);
                                }} className="rounded-lg border border-slate-300 bg-[#fffcf7] px-3 py-2 focus-visible:outline-[#d75c2e]">
                                    <option value="calendar">{t('Hele kalenderjaren', 'Full calendar years')}</option>
                                    <option value="rolling">{t('Laatste 12 maanden', 'Last 12 months')}</option>
                                </select>
                            </label>
                            <label className="grid min-w-0 grow gap-1">
                                {t('Zoek gebied', 'Search areas')}
                                <input type="search" autoComplete="off" placeholder={t('Buurt, wijk, stadsdeel of stad', 'Area, neighbourhood, district or city')}
                                    value={search} onChange={event => {
                                        setSearch(event.target.value);
                                        setCollapsed(new Set());
                                    }} className="min-w-0 rounded-lg border border-slate-300 bg-[#fffcf7] px-3 py-2 font-normal focus-visible:outline-[#d75c2e]" />
                            </label>
                        </div>
                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                            <div className="flex flex-wrap gap-2" role="group" aria-label={t('Weergave', 'Display')}>
                                <button type="button" aria-pressed={!perThousand} onClick={() => setPerThousand(false)} className={`rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#d75c2e] ${!perThousand ? 'border-[#d75c2e] bg-[#fff8ef] text-[#b84d26]' : 'border-slate-300 text-slate-600 hover:border-slate-500'}`}>{t('Aantallen', 'Counts')}</button>
                                <button type="button" aria-pressed={perThousand} onClick={() => setPerThousand(true)} className={`rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#d75c2e] ${perThousand ? 'border-[#d75c2e] bg-[#fff8ef] text-[#b84d26]' : 'border-slate-300 text-slate-600 hover:border-slate-500'}`}>{t('Per 1.000 woningen', 'Per 1,000 homes')}</button>
                            </div>
                            <label className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 sm:hidden">
                                {t('Sorteer op', 'Sort by')}
                                <select value={sortYear} onChange={event => setSortYear(Number(event.target.value))} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-[#d75c2e]">
                                    {periods.map(period => <option key={period.year} value={period.year}>{periodLabel(period)}</option>)}
                                </select>
                            </label>
                        </div>
                        <p className="mt-4 text-xs text-slate-600 sm:hidden">{t('De gekozen periode staat vooraan. Veeg opzij voor andere periodes →', 'The selected period comes first. Swipe the table for other periods →')}</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className={`w-full table-fixed border-collapse text-sm ${rolling ? 'min-w-[930px]' : 'min-w-[600px]'}`}>
                            <thead>
                                <tr className="border-b border-slate-200 bg-[#f8f3e8] text-left text-slate-700">
                                    <th scope="col" className="sticky left-0 z-10 w-40 bg-[#f8f3e8] p-3 font-semibold sm:w-64 sm:p-4">{t('Wijk (stadsdeel)', 'Neighbourhood (district)')}</th>
                                    {displayPeriods.map(({ year, start, end }) => (
                                        <th key={year} scope="col" aria-sort={sortYear === year ? 'descending' : 'none'} className={`p-2 text-right font-semibold sm:p-3 ${sortYear === year ? 'bg-[#fdecd8] text-[#8b3a1a]' : ''}`}>
                                            <button type="button" aria-label={t(`Sorteer op ${periodLabel({ year, start, end })}`, `Sort by ${periodLabel({ year, start, end })}`)} aria-pressed={sortYear === year} onClick={() => setSortYear(year)} className="whitespace-nowrap rounded px-1 py-1 hover:text-[#b84d26] focus-visible:outline-2 focus-visible:outline-[#d75c2e]">
                                                {rolling ? <><span className="block">{dateLabel(start)} –</span>{dateLabel(end)}</> : year}{sortYear === year ? ' ↓' : ''}
                                            </button>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {!visible.length && <tr><td colSpan={periods.length + 1} className="p-4 text-slate-600">{t('Geen gebieden gevonden.', 'No areas found.')}</td></tr>}
                                {visible.map(wijk => (
                                    <React.Fragment key={wijk.code}>
                                        <tr className="border-b border-slate-100 hover:bg-[#fff8ef]">
                                            <th scope="row" className="sticky left-0 z-10 bg-[#fffcf7] p-3 text-left font-medium sm:p-4">
                                                <button type="button" aria-expanded={wijk.open} onClick={() => toggle(wijk)} className="flex min-h-9 items-center gap-2 text-left hover:text-[#b84d26] focus-visible:outline-2 focus-visible:outline-[#d75c2e]">
                                                    <span aria-hidden="true" className="w-3 shrink-0 text-[#d75c2e]">{wijk.open ? '▾' : '▸'}</span>
                                                    <span className="font-semibold text-slate-900">{wijk.name}<span className="block text-xs font-normal text-slate-600">{wijk.district}</span></span>
                                                </button>
                                            </th>
                                            {displayPeriods.map(({ year }) => <td key={year} className={`p-2 text-right tabular-nums sm:p-3 ${sortYear === year ? 'bg-[#fff8ef] font-bold text-slate-900' : 'text-slate-700'}`}>{formatCell(wijk.counts[year], wijk.code, year)}</td>)}
                                        </tr>
                                        {wijk.open && [...wijk.buurten].sort((a, b) => b.counts[sortYear] - a.counts[sortYear]).map(buurt => (
                                            <tr key={buurt.buurtCode} className="border-b border-slate-100 bg-[#f8f3e8] text-slate-700">
                                                <th scope="row" className="sticky left-0 z-10 border-l-2 border-[#d75c2e] bg-[#f8f3e8] p-3 pl-7 text-left font-normal sm:p-4 sm:pl-9">{buurt.buurt}</th>
                                                {displayPeriods.map(({ year }) => <td key={year} className={`p-2 text-right tabular-nums sm:p-3 ${sortYear === year ? 'bg-[#fdecd8] font-semibold text-slate-900' : ''}`}>{formatCell(buurt.counts[year], buurt.buurtCode, year)}</td>)}
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="mt-6 rounded-xl border border-slate-200 bg-[#fffcf7] p-5 sm:p-6" aria-labelledby="over-cijfers-titel">
                    <h2 id="over-cijfers-titel" className="text-base font-bold text-slate-900">{t('Over deze cijfers', 'About these figures')}</h2>
                    <div className="mt-3 max-w-4xl space-y-3 text-sm leading-6 text-slate-600">
                        <p>
                            {t(`Het jaar volgt de wijzigingsdatum in de bron. De gegevensreeks start in juli 2021; ${statistics.asOf.slice(0, 4)} loopt tot ${statistics.asOf}. De vergelijking bovenaan gebruikt alleen volledige jaren. Oudere publicaties zijn ingedeeld volgens de huidige buurtgrenzen.`,
                                `Years follow the source's modified date. This data series starts in July 2021; ${statistics.asOf.slice(0, 4)} runs through ${statistics.asOf}. The comparison above uses complete years only. Older notices are assigned using current area boundaries.`)}
                        </p>
                        {perThousand && <p>{t('Per 1.000 woningen gebruikt de woningvoorraad op 1 januari van het jaar waarin de periode eindigt. Een streepje betekent dat geen passende woningvoorraad bekend is.', 'The per-1,000-homes view uses the housing stock on 1 January of the year in which the period ends. A dash means matching housing data is unavailable.')}{' '}<a className="underline hover:text-red-600" href="https://onderzoek.amsterdam.nl/dataset/basisbestand-gebieden-amsterdam-bbga" target="_blank" rel="noreferrer">{t('Bron: BBGA', 'Source: BBGA')}</a>.</p>}
                        <p>
                            {t('Dit zijn publicaties van verleende vergunningen, geen aanvragen, actieve vergunningen of daadwerkelijk verhuurde woningen. Records zonder bruikbare locatie ontbreken in de wijktabel.',
                                'These are published notices of granted permits, not applications, active permits or homes actually rented out. Records without a usable location are excluded from the area table.')}
                            {' '}{t('Niet in de wijktabel:', 'Excluded from the area table:')}{' '}{omittedByYear.map(item => `${item.year}: ${fmt(item.missing)}`).join(', ')}.
                        </p>
                        <p>
                            {t('Bronnen:', 'Sources:')}{' '}
                            <a className="underline hover:text-red-600" href="https://repository.overheid.nl/sru" target="_blank" rel="noreferrer">Overheid.nl</a>
                            {' · '}<a className="underline hover:text-red-600" href="https://api.data.amsterdam.nl/v1/docs/datasets/gebieden.html" target="_blank" rel="noreferrer">{t('gebiedsindeling Amsterdam', 'Amsterdam area boundaries')}</a>.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default StatisticsPage;
