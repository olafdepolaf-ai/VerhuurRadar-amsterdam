import React from 'react';
import { changeLanguage, language } from '../language';

const LanguageSwitch: React.FC = () => (
    <select
        aria-label="Language / Taal"
        value={language}
        onChange={event => changeLanguage(event.target.value as 'nl' | 'en')}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
    >
        <option value="nl">NL</option>
        <option value="en">EN</option>
    </select>
);

export default LanguageSwitch;
