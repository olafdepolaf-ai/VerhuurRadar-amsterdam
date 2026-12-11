import React, { useMemo, useState } from 'react';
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

const StatisticsPage: React.FC = () => {
    const [sortYear, setSortYear] = useState(latestCompleteYear);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [perThousand, setPerThousand] = useState(false);
    const housingStock = statistics.housingStock as Record<string, Record<string, number>>;
    const rate = (code: string, count: number, year: number): number | null => {
        const homes = housingStock[code]?.[year];
        return homes > 0 ? count / homes * 1000 : null;
    };

    const wijken = useMemo(() => {
        const byCode = new Map<string, WijkRow>();
        for (const buurt of statistics.rows as AreaRow[]) {
            let wijk = byCode.get(buurt.wijkCode);
            if (!wijk) {
                wijk = {
                    code: buurt.wijkCode,
                    name: buurt.wijk,
                    district: buurt.stadsdeel,
                    counts: Object.fromEntries(years.map(year => [String(year), 0])),
                    buurten: [],
                };
                byCode.set(wijk.code, wijk);
            }
            wijk.buurten.push(buurt);
            for (const year of years) wijk.counts[year] += buurt.counts[year] ?? 0;
        }
        return [...byCode.values()].filter(wijk => years.some(year => wijk.counts[year] > 0)).sort((a, b) => {
            const aValue = perThousand ? rate(a.code, a.counts[sortYear], sortYear) ?? -1 : a.counts[sortYear];
            const bValue = perThousand ? rate(b.code, b.counts[sortYear], sortYear) ?? -1 : b.counts[sortYear];
            return bValue - aValue || a.name.localeCompare(b.name, locale);
        });
    }, [sortYear, perThousand]);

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

    return (
        <main className="min-h-[100dvh] px-4 pb-16 sm:px-6">
            <div className="mx-auto max-w-5xl">
                <header className="flex items-center justify-between gap-4 py-5">
                    <a href={`/?lang=${language}`} className="flex items-center gap-2 font-bold text-xl text-slate-900 hover:text-red-600" aria-label={t('Terug naar VerhuurBuur', 'Back to VerhuurBuur')}>
                        <VerhuurRadarIcon className="h-8 w-8" />
                        <span>Verhuur<span className="text-red-600">Buur</span></span>
                    </a>
                    <LanguageSwitch />
                </header>

                <div className="pt-6 sm:pt-10">
                    <a href={`/?lang=${language}`} className="text-sm font-semibold text-slate-600 hover:text-red-600">← {t('Terug naar de kaart', 'Back to the map')}</a>
                    <h1 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl">{t('Vakantieverhuur per wijk', 'Holiday rental permits by neighbourhood')}</h1>
                    <p className="mt-3 max-w-2xl text-slate-600">
                        {t('Hoeveel publicaties over verleende vakantieverhuurvergunningen vallen in elk jaar? Bekijk de cijfers per wijk en klap een wijk open voor de buurten.',
                            'How many notices of granted holiday rental permits fall in each year? Explore the figures by neighbourhood and expand one to see its smaller areas.')}
                    </p>
                </div>

                <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5" aria-label={t('Amsterdam totaal', 'Amsterdam total')}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(`Amsterdam · ${latestCompleteYear}`, `Amsterdam · ${latestCompleteYear}`)}</p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <strong className="text-3xl text-slate-900">{fmt(cityCount)}</strong>
                        <span className="text-sm text-slate-600">{t('verleende vergunningpublicaties', 'published granted permits')}</span>
                        <span className="text-sm font-semibold text-slate-700">{`${cityChange >= 0 ? '+' : ''}${fmt(cityChange)} (${cityChange >= 0 ? '+' : ''}${(cityChange / previousCityCount * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}%) ${t(`t.o.v. ${previousYear}`, `vs ${previousYear}`)}`}</span>
                    </div>
                </section>

                <section aria-label={t('In het kort', 'At a glance')} className="mt-3 grid gap-3 sm:grid-cols-3">
                    {[
                        { label: t(`Meeste in ${latestCompleteYear}`, `Most in ${latestCompleteYear}`), wijk: leader, detail: leader ? fmt(leader.counts[latestCompleteYear]) : '—' },
                        { label: t(`Grootste stijging t.o.v. ${previousYear}`, `Largest increase vs ${previousYear}`), wijk: rising, detail: rising ? `+${fmt(change(rising))}` : '—' },
                        { label: t(`Grootste daling t.o.v. ${previousYear}`, `Largest decrease vs ${previousYear}`), wijk: falling, detail: falling ? fmt(change(falling)) : '—' },
                    ].map(item => (
                        <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
                            <p className="mt-2 text-lg font-bold text-slate-900">{item.wijk?.name ?? '—'}</p>
                            <p className="text-sm text-slate-600">{item.wijk?.district} · {item.detail} {t('publicaties', 'notices')}</p>
                        </div>
                    ))}
                </section>

                <section className="mt-8 rounded-xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 p-4 sm:p-5">
                        <h2 className="text-lg font-bold text-slate-900">{t('Cijfers per wijk en jaar', 'Figures by neighbourhood and year')}</h2>
                        <p className="mt-1 text-sm text-slate-600">{t('Tik op een jaar om daarop te sorteren. Tik op een wijk voor de buurten.', 'Select a year to sort by it. Select a neighbourhood to see its smaller areas.')}</p>
                        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('Weergave', 'Display')}>
                            <button type="button" aria-pressed={!perThousand} onClick={() => setPerThousand(false)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${!perThousand ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-300 text-slate-600 hover:border-slate-500'}`}>{t('Aantallen', 'Counts')}</button>
                            <button type="button" aria-pressed={perThousand} onClick={() => setPerThousand(true)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${perThousand ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-300 text-slate-600 hover:border-slate-500'}`}>{t('Per 1.000 woningen', 'Per 1,000 homes')}</button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[690px] border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-left text-slate-600">
                                    <th scope="col" className="sticky left-0 z-10 bg-white p-3 font-semibold sm:p-4">{t('Wijk (stadsdeel)', 'Neighbourhood (district)')}</th>
                                    {years.map(year => (
                                        <th key={year} scope="col" className="p-2 text-right font-semibold sm:p-3">
                                            <button type="button" aria-label={t(`Sorteer op ${year}`, `Sort by ${year}`)} aria-pressed={sortYear === year} onClick={() => setSortYear(year)} className={`rounded px-1 py-1 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600 ${sortYear === year ? 'text-red-600 underline underline-offset-4' : ''}`}>
                                                {year}{year === 2021 || year === Number(statistics.asOf.slice(0, 4)) ? '*' : ''}
                                            </button>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {wijken.map(wijk => (
                                    <React.Fragment key={wijk.code}>
                                        <tr className="border-b border-slate-100 hover:bg-red-50">
                                            <th scope="row" className="sticky left-0 z-10 bg-white p-3 text-left font-medium sm:p-4">
                                                <button type="button" aria-expanded={expanded === wijk.code} onClick={() => setExpanded(expanded === wijk.code ? null : wijk.code)} className="flex items-center gap-2 text-left hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600">
                                                    <span aria-hidden="true" className="w-3 text-red-600">{expanded === wijk.code ? '▾' : '▸'}</span>
                                                    <span>{wijk.name}<span className="block text-xs font-normal text-slate-500">{wijk.district}</span></span>
                                                </button>
                                            </th>
                                            {years.map(year => <td key={year} className="p-2 text-right tabular-nums sm:p-3">{formatCell(wijk.counts[year], wijk.code, year)}</td>)}
                                        </tr>
                                        {expanded === wijk.code && wijk.buurten.sort((a, b) => b.counts[sortYear] - a.counts[sortYear]).map(buurt => (
                                            <tr key={buurt.buurtCode} className="border-b border-slate-100 bg-slate-50 text-slate-700">
                                                <th scope="row" className="sticky left-0 z-10 bg-slate-50 p-3 pl-9 text-left font-normal sm:p-4 sm:pl-10">{buurt.buurt}</th>
                                                {years.map(year => <td key={year} className="p-2 text-right tabular-nums sm:p-3">{formatCell(buurt.counts[year], buurt.buurtCode, year)}</td>)}
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <p className="mt-4 text-sm text-slate-600">
                    {t(`* Het jaar volgt de wijzigingsdatum in de bron. De gegevensreeks start in juli 2021; ${statistics.asOf.slice(0, 4)} loopt tot ${statistics.asOf}. De vergelijking bovenaan gebruikt alleen volledige jaren. Oudere publicaties zijn ingedeeld volgens de huidige buurtgrenzen.`,
                        `* Years follow the source's modified date. This data series starts in July 2021; ${statistics.asOf.slice(0, 4)} runs through ${statistics.asOf}. The comparison above uses complete years only. Older notices are assigned using current area boundaries.`)}
                </p>
                {perThousand && <p className="mt-2 text-sm text-slate-600">{t('Per 1.000 woningen gebruikt de woningvoorraad op 1 januari van hetzelfde jaar. Een streepje betekent dat geen passende woningvoorraad bekend is.', 'The per-1,000-homes view uses the housing stock on 1 January of the same year. A dash means matching housing data is unavailable.')}{' '}<a className="underline hover:text-red-600" href="https://onderzoek.amsterdam.nl/dataset/basisbestand-gebieden-amsterdam-bbga" target="_blank" rel="noreferrer">{t('Bron: BBGA', 'Source: BBGA')}</a>.</p>}
                <p className="mt-2 text-sm text-slate-600">
                    {t('Dit zijn publicaties van verleende vergunningen, geen aanvragen, actieve vergunningen of daadwerkelijk verhuurde woningen. Records zonder bruikbare locatie ontbreken in de wijktabel.',
                        'These are published notices of granted permits, not applications, active permits or homes actually rented out. Records without a usable location are excluded from the area table.')}
                    {' '}{t('Niet in de wijktabel:', 'Excluded from the area table:')}{' '}{omittedByYear.map(item => `${item.year}: ${fmt(item.missing)}`).join(', ')}.
                    {' '}{t('Bron:', 'Source:')}{' '}
                    <a className="underline hover:text-red-600" href="https://repository.overheid.nl/sru" target="_blank" rel="noreferrer">Overheid.nl</a>
                    {' · '}<a className="underline hover:text-red-600" href="https://api.data.amsterdam.nl/v1/docs/datasets/gebieden.html" target="_blank" rel="noreferrer">{t('gebiedsindeling Amsterdam', 'Amsterdam area boundaries')}</a>.
                </p>
            </div>
        </main>
    );
};

export default StatisticsPage;
