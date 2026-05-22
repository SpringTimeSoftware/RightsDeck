// src/components/pages/TranslatorPage.jsx
import React, { useRef } from "react";
import "../styles/TranslatorPage.css";

const translators = [
    {
        id: 1,
        name: "Yoko Abe",
        country: "Japan",
        nativeLanguage: "Japanese",
        translationLanguage: "Japanese to English",
        YearsofExperience:"10 years they have worked in translation",
        Specialization:"Literature, Medical, Legal, Technical, Children’s Books, etc.",
        Education:"Their academic background or translation studies",
        image: "	https://japanbookbank.com/img/translators/IMG_abeyoko.JPG",
        bio: "Yoko is a Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths.",
    },
    {
        id: 2,
        name: "Haruto Sato",
        country: "Japan",
        nativeLanguage: "Japanese",
        translationLanguage: "Japanese to English",
         YearsofExperience	:" 10 years they have worked in translation",
        Specialization:"Literature, Medical, Legal, Technical, Children’s Books, etc.",
         Education:"Their academic background or translation studies",
        image: "https://japanbookbank.com/img/translators/JanettBlesch.jpg",
        bio: "Haruto specializes in business and technical document translation for global clients Dialogue bridges voices of the unheard.Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths..",
    },
    {
        id: 3,
        name: "Ravi Sharma",
        country: "India",
        nativeLanguage: "Hindi",
        translationLanguage: "Hindi to English",
         YearsofExperience	:" 10 years they have worked in translation",
        Specialization:"Literature, Medical, Legal, Technical, Children’s Books, etc.",
         Education:"Their academic background or translation studies",
        image: "https://japanbookbank.com/img/translators/RichardDonovan.png",
        bio: "Ravi has translated over 200 books from Hindi to English and is known for his precision.Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths.",
    },
    {
        id: 4,
        name: "Anjali Mehta",
        country: "India",
        nativeLanguage: "Hindi",
        translationLanguage: "Hindi to English",
         YearsofExperience	:" 10 years they have worked in translation",
        Specialization:"Literature, Medical, Legal, Technical, Children’s Books, etc.",
         Education:"Their academic background or translation studies",
        image: "https://japanbookbank.com/img/translators/Anna%20Sanner%202022.jpeg",
        bio: "Anjali works with NGOs translating local government content for international reports.Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths.",
    },
    {
        id: 5,
        name: "Mei Ling",
        country: "China",
        nativeLanguage: "Chinese",
        translationLanguage: "Chinese to English",
         YearsofExperience	:"10 years they have worked in translation",
          Specialization:"Literature, Medical, Legal, Technical, Children’s Books, etc.",
           Education:"Their academic background or translation studies",
        image: "https://japanbookbank.com/img/translators/YukiTejima.jpg",
        bio: "Mei has a strong background in translating historical and literary Chinese texts.Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths.",
    },
    {
        id: 6,
        name: "Chen Wei",
        country: "China",
        nativeLanguage: "Chinese",
        translationLanguage: "Chinese to English",
         YearsofExperience	: "10 years they have worked in translation",
        Specialization  :     "Literature, Medical, Legal, Technical, Children’s Books, etc.",
         Education:"Their academic background or translation studies",
        image: "https://japanbookbank.com/img/translators/YukiSano.jpg",
        bio: "Chen specializes in medical translation and is fluent in both simplified and traditional Chinese.Dialogue bridges voices of the unheard. Words transform stories of the past. Communication reflects hearts beyond borders. Understanding illuminates diverse perspectives. Language unites the future of humanity. Dialogue connects diverse perspectives. Dialogue transforms hearts beyond borders. Voice bridges the future of humanity. Expression shapes the essence of identity. Voice shapes stories of the past. Words carry cultures through time. Communication transcends barriers of belief. Translation unlocks meaning in silence. Voice reveals the soul of nations. Dialogue heals what history divided. Language preserves the roots of identity. Expression gives life to ideas. Communication opens doors of empathy. Understanding breaks walls of isolation. Words echo the truth of generations. Language connects the spirit of humanity. Dialogue speaks beyond silence. Voice carries the burden of memory. Words unveil new worlds. Understanding paints bridges across minds. Expression defines the rhythm of thought. Translation makes the distant familiar. Dialogue ignites shared hope. Language crosses oceans of difference. Voice shares the song of life. Understanding kindles compassion. Communication mends broken stories. Words dance across generations. Dialogue teaches unity in diversity. Expression inspires the unheard. Language makes strangers kin. Communication breathes between worlds. Understanding softens hardened hearts. Translation restores lost connections. Voice carves paths through chaos. Language holds ancient dreams. Dialogue brings peace to pages. Words reflect hidden truths.",
    },
];

const countries = ["India", "Japan", "China"];

function TranslatorPage() {
    const sectionRefs = {
        India: useRef(null),
        Japan: useRef(null),
        China: useRef(null),
    };

    const scrollToSection = (country) => {
        const ref = sectionRefs[country];
        if (ref?.current) {
            ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto bg-blue-100 ml-4">
           {/* <center><h1 className="text-4xl font-bold mb-10 ">Translator Directory</h1></center>  */}

            <div className="flex gap-6">
                {/* Sidebar */}
                <aside className="w-full sm:w-2/6">
                    <div className="flex flex-col gap-3">
                        {countries.map((country) => (
                            <button
                                key={country}
                                onClick={() => scrollToSection(country)}
                                className="px-4 py-2 rounded border font-semibold text-left text-lg bg-white text-gray-800 hover:bg-blue-100"
                            >
                                {country}
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="w-svw space-y-10 max-h-[90vh] overflow-y-auto scrollbar-hide pr-2 ml-40">
                    {countries.map((country) => {
                        const filtered = translators.filter((t) => t.country === country);
                        return (
                            <section key={country} ref={sectionRefs[country]}>
                                <h2 className="text-3xl font-bold mb-6 border-b pb-2 text-gray-800">
                                    {country}
                                </h2>
                                {filtered.map((t) => (
                                    <div key={t.id} className="mb-6 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                                        {/* 2-column layout */}
                                        <div className="flex  md:flex-row gap-2 h-48">
                                            {/* Left Column - Text Info */}
                                            <div className="flex-1 space-y-1  ">
                                                <h3 className="text-2xl font-semibold text-blue-900">{t.name}</h3>
                                                <hr></hr>
                                                <p className="text-lg">
                                                    <strong>Native Language:</strong> {t.nativeLanguage}
                                                </p>
                                                <p className="text-lg">
                                                    <strong>Translation:</strong> {t.translationLanguage}
                                                </p>
                                              <p  className="text-lg"></p>
                                              <strong>Specialization</strong>{t.Specialization}
                                              <p  className="text-lg"></p>
                                              <strong>Years of Experience</strong>{t.YearsofExperience}
                                              <p  className="text-lg"></p>
                                              <strong>Education</strong>{t.Education}
                                             
                                              
                                              
                                            </div>

                                            {/* Right Column - Image */}
                                            <div>
                                                <img
                                                    src={t.image}
                                                    alt={t.name}
                                                    className="w-36 h-52 object-cover rounded shadow-md"
                                                />
                                            </div>
                                        </div>

                                        {/* Bio Section */}
                                        <div className="mt-2">
                                            <h4 className="text-xl font-semibold text-gray-800 mb-2">Bio</h4>
                                            <p className="text-gray-700 text-lg leading-relaxed">{t.bio}</p>
                                            <hr></hr>
                                        </div>
                                    </div>
                                ))}

                            </section>
                        );
                    })}
                </main>
            </div>
        </div>
    );
}

export default TranslatorPage;
