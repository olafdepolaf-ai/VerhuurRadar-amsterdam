import React from 'react';
import { changeLanguage, language } from '../language';

const LanguageSwitch: React.FC = () => (
    <select
        aria-label="Language / Taal"
        value={language}
        onChange={event => changeLanguage(event.target.value as 'nl' | 'en')}
        className="language-select"
    >
        <option value="nl">🇳🇱 Nederlands</option>
        <option value="en">🇬🇧 English</option>
    </select>
);

export default LanguageSwitch;
