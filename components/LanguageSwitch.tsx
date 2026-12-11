import React, { useEffect, useRef, useState } from 'react';
import { changeLanguage, language, t } from '../language';

const OPTIONS = [
    { code: 'nl', flag: '🇳🇱', label: 'Nederlands' },
    { code: 'en', flag: '🇬🇧', label: 'English' },
] as const;

const LanguageSwitch: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const closeOnOutsideClick = (event: PointerEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [isOpen]);

    const current = OPTIONS.find(option => option.code === language) ?? OPTIONS[0];

    return (
        <div className="relative" ref={wrapperRef}>
            <button
                ref={buttonRef}
                type="button"
                aria-label={t('Taal kiezen, huidige taal Nederlands', 'Choose language, current language English')}
                aria-expanded={isOpen}
                aria-controls="language-options"
                onClick={() => setIsOpen(open => !open)}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-300 bg-white/95 text-xl leading-none hover:border-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
                <span aria-hidden="true">{current.flag}</span>
            </button>
            {isOpen && (
                <div id="language-options" role="group" aria-label="Language / Taal" className="absolute right-0 mt-2 w-40 rounded-xl border border-slate-300 bg-white p-1">
                    {OPTIONS.map(option => (
                        <button
                            key={option.code}
                            type="button"
                            aria-pressed={language === option.code}
                            onClick={() => {
                                changeLanguage(option.code);
                                setIsOpen(false);
                                buttonRef.current?.focus();
                            }}
                            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-red-600 ${language === option.code ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700'}`}
                        >
                            <span aria-hidden="true" className="text-lg leading-none">{option.flag}</span>
                            <span>{option.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageSwitch;
