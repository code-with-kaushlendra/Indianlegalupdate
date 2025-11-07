

import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to fix module resolution issues.
import * as rrd from 'react-router-dom';
import { BookOpenIcon, ChevronDownIcon } from '../icons/Icons.tsx';

const API_URL = 'https://script.google.com/macros/s/AKfycbzIHJiLwz6-ygKxv6nUjHYV7LnsPi89KpRyqnyeNJKhqR6zjA_mM-NYvcOUhjoNq9fL/exec';

// Flat interfaces for data from the Google Sheet
interface Chapter {
    id: number;
    actSlug: string;
    chapterNumber: number;
    title: string;
    description: string;
}

interface Section {
    id: number;
    chapterId: number;
    sectionNumber: number;
    title: string;
    text: string;
}

const ActDetailPage: React.FC = () => {
    // Fix: Use hook from the namespace import.
    const { slug } = rrd.useParams<{ slug: string }>();
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [sections, setSections] = useState<Record<number, Section[]>>({});
    const [loadingChapters, setLoadingChapters] = useState(true);
    const [loadingSections, setLoadingSections] = useState<Record<number, boolean>>({});
    const [error, setError] = useState<string | null>(null);
    const [activeChapterId, setActiveChapterId] = useState<number | null>(null);

    // 1. Fetch the list of chapters when the component loads
    useEffect(() => {
        const fetchChapters = async () => {
            if (!slug) return;
            setLoadingChapters(true);
            setError(null);
            try {
                // Use the 'chapters' endpoint, which the backend supports
                const response = await fetch(`${API_URL}?path=chapters&slug=${slug}`);
                if (!response.ok) throw new Error(`Failed to fetch chapters. Status: ${response.status}`);
                
                const data = await response.json();
                
                if (Array.isArray(data)) {
                    setChapters(data);
                } else if (data && data.error) {
                    const errorMessage = `API Error: "${data.message || data.error}". Please check your Google Sheet tab names and Apps Script deployment.`;
                    throw new Error(errorMessage);
                } else {
                     const errorMessage = `Unexpected API response for chapters. Check the API output.`;
                     console.error("Raw API response:", data);
                     throw new Error(errorMessage);
                }

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoadingChapters(false);
            }
        };
        fetchChapters();
    }, [slug]);

    // 2. Fetch sections for a chapter only when its accordion is opened
    const handleChapterToggle = async (chapterId: number) => {
        const isOpening = activeChapterId !== chapterId;
        setActiveChapterId(isOpening ? chapterId : null);

        // Fetch only if we're opening the accordion and haven't fetched these sections before
        if (isOpening && !sections[chapterId]) {
            setLoadingSections(prev => ({ ...prev, [chapterId]: true }));
            try {
                // Use the 'sections' endpoint, which the backend supports
                const response = await fetch(`${API_URL}?path=sections&chapterId=${chapterId}`);
                if (!response.ok) throw new Error("Failed to fetch sections.");
                
                const data = await response.json();
                
                if (Array.isArray(data)) {
                    setSections(prev => ({ ...prev, [chapterId]: data }));
                } else {
                     throw new Error("API returned unexpected data format for sections.");
                }
                
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoadingSections(prev => ({ ...prev, [chapterId]: false }));
            }
        }
    };

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
                {/* Fix: Use component from the namespace import. */}
                <rrd.NavLink to="/acts" className="text-gold hover:underline font-semibold">
                    &larr; Back to All Acts
                </rrd.NavLink>
            </div>

            <div className="bg-white dark:bg-navy p-6 sm:p-8 rounded-lg shadow-lg">
                <div className="text-center mb-8 border-b border-gray-200 dark:border-gray-700 pb-8">
                    <BookOpenIcon className="mx-auto h-12 w-12 text-gold mb-4" />
                    <h1 className="font-heading text-4xl font-bold text-navy dark:text-white">
                        {slug?.toUpperCase()}
                    </h1>
                    <p className="mt-2 text-lg text-dark-gray dark:text-gray-300">Chapters & Sections</p>
                </div>

                {loadingChapters && <p className="text-center py-10">Loading chapters...</p>}
                {error && <p className="text-center text-red-500 font-semibold py-10">{error}</p>}
                
                {!loadingChapters && chapters.length === 0 && !error && (
                    <p className="text-center text-gray-500 py-10">No chapters found for this act.</p>
                )}
                
                <div className="space-y-4">
                    {chapters.map((chapter) => (
                        <div key={chapter.id} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                            <button
                                onClick={() => handleChapterToggle(chapter.id)}
                                className="w-full flex justify-between items-center p-4 text-left bg-light-neutral dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors"
                                aria-expanded={activeChapterId === chapter.id}
                            >
                                <div>
                                    <h2 className="font-bold font-heading text-lg text-gold">Chapter {chapter.chapterNumber}: {chapter.title}</h2>
                                    <p className="text-sm text-dark-gray dark:text-gray-400">{chapter.description}</p>
                                </div>
                                <ChevronDownIcon className={`w-6 h-6 transform transition-transform ${activeChapterId === chapter.id ? 'rotate-180' : ''}`} />
                            </button>
                            {activeChapterId === chapter.id && (
                                <div className="p-4 space-y-3 bg-white dark:bg-navy">
                                    {loadingSections[chapter.id] && <p className="text-dark-gray dark:text-gray-300">Loading sections...</p>}
                                    {sections[chapter.id] && sections[chapter.id].map(section => (
                                        // Fix: Use component from the namespace import.
                                        <rrd.NavLink
                                            key={section.id}
                                            to={`/section/${section.id}`}
                                            className="block p-3 border-l-4 border-gold bg-light-neutral dark:bg-gray-800/50 rounded-r-lg hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors"
                                        >
                                            <h3 className="font-bold text-navy dark:text-light-neutral">Section {section.sectionNumber}: {section.title}</h3>
                                            <p className="mt-1 text-sm text-dark-gray dark:text-gray-300 line-clamp-2">{section.text}</p>
                                        </rrd.NavLink>
                                    ))}
                                    {sections[chapter.id] && sections[chapter.id].length === 0 && (
                                        <p className="text-sm text-gray-500">No sections found for this chapter.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ActDetailPage;