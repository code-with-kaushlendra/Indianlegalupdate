

import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to fix module resolution issues.
import * as rrd from 'react-router-dom';

const API_URL = 'https://script.google.com/macros/s/AKfycbzIHJiLwz6-ygKxv6nUjHYV7LnsPi89KpRyqnyeNJKhqR6zjA_mM-NYvcOUhjoNq9fL/exec';

interface Section {
    id: number;
    chapterId: number;
    sectionNumber: number;
    title: string;
    text: string;
}

const SectionDetailPage: React.FC = () => {
    // Fix: Use hook from the namespace import.
    const { id } = rrd.useParams<{ id: string }>();
    const [section, setSection] = useState<Section | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSection = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const response = await fetch(`${API_URL}?path=section&id=${id}`);
                if (!response.ok) throw new Error("Failed to fetch section data.");
                const data = await response.json();

                if (data && typeof data === 'object' && !Array.isArray(data)) {
                     if (data.error) {
                        throw new Error(`API Error: ${data.message || data.error}`);
                     }
                    setSection(data as Section);
                } else {
                    throw new Error("API returned unexpected data format for a single section.");
                }

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchSection();
    }, [id]);

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-8">
             <div className="mb-6">
                <button onClick={() => window.history.back()} className="text-gold hover:underline font-semibold cursor-pointer bg-transparent border-none p-0 text-left">
                    &larr; Back to Chapters
                </button>
            </div>
            <div className="bg-white dark:bg-navy p-8 sm:p-12 rounded-lg shadow-lg">
                {loading && <p className="text-center">Loading section...</p>}
                {error && <p className="text-center text-red-500 font-semibold">Error: {error}</p>}
                {section && (
                    <div className="space-y-6">
                        <header>
                            <p className="text-gold font-semibold">Section {section.sectionNumber}</p>
                            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-1">
                                {section.title}
                            </h1>
                        </header>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                            <h2 className="font-heading text-xl font-bold text-dark-gray dark:text-gray-200 mb-3">Official Text</h2>
                            <p className="text-dark-gray dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                {section.text}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SectionDetailPage;
