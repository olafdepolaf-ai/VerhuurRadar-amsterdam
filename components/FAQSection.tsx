import React, { useState } from 'react';
import { language, t } from '../language';

interface FaqItem {
    q: string;
    a: string;
    l?: string;
    lt?: string;
}

const FAQ_ITEMS_NL: FaqItem[] = [
    {
        q: "Wat is tijdelijke vakantieverhuur?",
        a: "Bij vakantieverhuur verhuurt de bewoner de hele woning. De bewoner is zelf niet thuis.\nDit is anders dan een Bed & Breakfast, waarbij de bewoner wel thuis is.",
    },
    {
        q: "Waar komt deze data vandaan?",
        a: "Deze website toont openbare gegevens van de Gemeente Amsterdam, gepubliceerd op Overheid.nl. Het gaat alleen om verleende vergunningen.",
    },
    {
        q: "Wat zijn de belangrijkste voorwaarden?",
        a: "De woning moet uw hoofdverblijf zijn. U mag aan maximaal 4 personen tegelijk verhuren voor maximaal 30 nachten per kalenderjaar. Sociale huurwoningen mogen niet verhuurd worden. Daarnaast zijn een registratienummer, een vergunning en het vooraf melden van elke verhuurperiode verplicht.\n\nNaast de regels van de gemeente gelden ook de regels van uw Vereniging van Eigenaren (VvE). Als de VvE verhuur verbiedt, mag het niet.",
        l: "https://www.amsterdam.nl/wonen-bouwen-verbouwen/woonruimte-verhuren/regels-verhuur-woning/",
        lt: "Bekijk meer regels op amsterdam.nl",
    },
    {
        q: "Hoe meld ik overlast?",
        a: "Ervaart u overlast van vakantieverhuur in uw buurt? Meld dit bij de gemeente Amsterdam.",
        l: "https://www.amsterdam.nl/wonen-bouwen-verbouwen/illegale-vakantie-verhuur-woonfraude-of/",
        lt: "Overlast melden op amsterdam.nl",
    },
    {
        q: "Wat kost een vergunning en hoe lang is die geldig?",
        a: "Een vergunning kost eenmalig € 76,- (in 2026). De vergunning is geldig voor het lopende jaar tot 1 april van het volgende jaar.\n\nEr is een plan voor 2027 om de geldigheidsduur te verlengen naar 2 jaar in plaats van 15 maanden. Dit bespaart verhuurders kosten en administratie. De regels voor het maximumaantal nachten blijven gelijk.",
        l: "https://www.amsterdam.nl/nieuws/nieuwsoverzicht/nieuwe-woonregels/",
        lt: "Lees meer over de nieuwe woonregels",
    },
    {
        q: "Betekent een vergunning ook verhuur?",
        a: "Nee, een vergunning geeft alleen toestemming. Het is niet zeker of er ook echt is verhuurd. Die informatie is niet openbaar.",
    },
    {
        q: "Hoe hoog zijn de boetes?",
        a: "Voor verhuur zonder vergunning of het niet vooraf melden, kan een boete volgen. Voor particulieren is dit € 1.500,-.",
    },
    {
        q: "Nieuwe regels voor Centrum en De Pijp per 2026",
        a: "Vanaf 1 april 2026 geldt er een limiet van maximaal 15 nachten per jaar voor de Haarlemmerbuurt, Jordaan, Grachtengordel-West/Zuid, De Weteringschans, Burgwallen-Nieuwe Zijde, Nieuwmarkt/Lastage en Oude Pijp.\nHeeft u hier tussen 1 januari en 1 april 2026 al 15 nachten verhuurd? Dan mag u de rest van 2026 niet meer verhuren.",
        l: "https://www.amsterdam.nl/wonen-bouwen-verbouwen/huisvestingsvergunning/vergunning-vakantieverhuur-aanvragen/regels-vakantieverhuur-deel-centrum-en/",
        lt: "Lees de regels op Amsterdam.nl",
    },
];

const FAQ_ITEMS_EN: FaqItem[] = [
    { q: 'What is short-term holiday rental?', a: 'The resident rents out the entire home while away. This differs from a bed and breakfast, where the resident remains at home.' },
    { q: 'Where does the data come from?', a: 'This site shows public data from the City of Amsterdam, published on Overheid.nl. It includes granted permits only.' },
    { q: 'What are the main requirements?', a: 'The home must be your main residence. You may rent it to no more than four people at a time, for up to 30 nights per calendar year. Social housing cannot be rented out. A registration number, a permit and advance notice of each rental period are also required.\n\nRules set by your homeowners’ association (VvE) also apply. If the VvE prohibits rentals, they are not allowed.', l: FAQ_ITEMS_NL[2].l, lt: 'Read the rules on amsterdam.nl (Dutch)' },
    { q: 'How can I report nuisance?', a: 'If holiday rentals in your neighbourhood cause a nuisance, you can report it to the City of Amsterdam.', l: FAQ_ITEMS_NL[3].l, lt: 'Report nuisance on amsterdam.nl (Dutch)' },
    { q: 'What does a permit cost and how long is it valid?', a: 'A permit has a one-off cost of €76 in 2026. It is valid for the current year until 1 April of the following year.\n\nThere is a proposal for 2027 to extend its validity to two years rather than 15 months. The limit on the number of rental nights would remain unchanged.', l: FAQ_ITEMS_NL[4].l, lt: 'Read about the proposed rules (Dutch)' },
    { q: 'Does a permit mean the home was rented out?', a: 'No. A permit grants permission, but does not show whether a rental actually took place. That information is not public.' },
    { q: 'What are the fines?', a: 'Renting without a permit or failing to give advance notice can lead to a fine. For individuals, the fine is €1,500.' },
    { q: 'New rules for the city centre and De Pijp in 2026', a: 'From 1 April 2026, a maximum of 15 nights per year applies in Haarlemmerbuurt, Jordaan, Grachtengordel-West/Zuid, De Weteringschans, Burgwallen-Nieuwe Zijde, Nieuwmarkt/Lastage and Oude Pijp. If you already rented for 15 nights between 1 January and 1 April 2026, you cannot rent the home again during the rest of 2026.', l: FAQ_ITEMS_NL[7].l, lt: 'Read the rules on amsterdam.nl (Dutch)' },
];

const FAQItem: React.FC<FaqItem> = ({ q, a, l, lt }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b last:border-0">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full py-3 px-4 text-left flex justify-between items-center hover:bg-slate-50">
                <span className="font-semibold text-sm">{q}</span>
                <span className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                </span>
            </button>
            <div className={`overflow-hidden transition-all ${isOpen ? 'max-h-[800px]' : 'max-h-0'}`}>
                <div className="p-4 pt-0 text-sm text-slate-600 space-y-2">
                    {a.split('\n').map((p, i) => <p key={i}>{p}</p>)}
                    {l && (
                        <a href={l} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-red-600 hover:underline">
                            {lt || t('Lees meer', 'Read more')}
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
};

const FAQSection: React.FC = () => (
    <div className="w-full max-w-2xl mx-auto mt-8 bg-white rounded-xl shadow-sm border text-left">
        {(language === 'en' ? FAQ_ITEMS_EN : FAQ_ITEMS_NL).map((item, i) => <FAQItem key={i} {...item} />)}
    </div>
);

export default FAQSection;
