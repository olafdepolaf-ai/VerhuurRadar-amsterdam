export type Language = 'nl' | 'en';

const languageFromUrl = new URLSearchParams(window.location.search).get('lang');
const savedLanguage = window.localStorage.getItem('verhuurbuur-language');

export let language: Language = languageFromUrl === 'en' || languageFromUrl === 'nl'
    ? languageFromUrl
    : savedLanguage === 'en' || savedLanguage === 'nl'
        ? savedLanguage
        : navigator.language.toLowerCase().startsWith('nl') ? 'nl' : 'en';

export const t = (nl: string, en: string): string => language === 'en' ? en : nl;
export let locale = language === 'en' ? 'en-GB' : 'nl-NL';

const englishMonths: Record<string, string> = { Mrt: 'Mar', Mei: 'May', Okt: 'Oct' };
export const formatTrendMonth = (label: string): string => language === 'en'
    ? label.replace(/^(Mrt|Mei|Okt)/, month => englishMonths[month])
    : label;

export function changeLanguage(next: Language): void {
    language = next;
    locale = next === 'en' ? 'en-GB' : 'nl-NL';
    window.localStorage.setItem('verhuurbuur-language', next);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState(null, '', url.toString());
    document.documentElement.lang = next;
    window.dispatchEvent(new Event('verhuurbuur-language-change'));
}
