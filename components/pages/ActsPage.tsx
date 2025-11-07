
// File: components/pages/ActsPage.tsx

import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to fix module resolution issues.
import * as rrd from 'react-router-dom';
import { BookOpenIcon, LinkIcon } from '../icons/Icons.tsx';

// PASTE YOUR DEPLOYED GOOGLE APPS SCRIPT WEB APP URL HERE
const API_URL = 'https://script.google.com/macros/s/AKfycbzIHJiLwz6-ygKxv6nUjHYV7LnsPi89KpRyqnyeNJKhqR6zjA_mM-NYvcOUhjoNq9fL/exec';

// Define a type for the Act object we expect from the API
interface Act {
    id: number;
    slug: string;
    name: string;
    description: string;
    sectionsCount: number;
    casesLinked: string;
}

const ActsPage: React.FC = () => {
    const [acts, setActs] = useState<Act[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchActs = async () => {
            try {
                setLoading(true);
                setError(null);
                // Append the correct path to fetch the acts data
                const response = await fetch(`${API_URL}?path=acts`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch data. Status: ${response.status}`);
                }
                const data: Act[] = await response.json();
                setActs(data);
            } catch (err: any) {
                setError(err.message || 'An unknown error occurred.');
                console.error("Failed to fetch acts:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchActs();
    }, []); // The empty dependency array ensures this runs only once on component mount

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <BookOpenIcon className="mx-auto h-12 w-12 text-gold mb-4" />
                <h1 className="mt-4 text-4xl font-bold font-heading text-navy dark:text-white">The Model Acts</h1>
                <p className="mt-2 text-lg text-dark-gray dark:text-gray-300">
                    Browse BNS, BNSS, and BSA by chapter and section.
                </p>
            </div>

            <div className="space-y-8">
                {loading && <p className="text-center">Loading acts...</p>}
                {error && <p className="text-center text-red-500">Error: {error}</p>}
                {!loading && !error && acts.map((act) => (
                    <div key={act.id} className="bg-white dark:bg-navy p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
                       <h2 className="font-heading text-2xl font-bold text-gold">{act.name} ({act.slug.toUpperCase()})</h2>
                       <p className="mt-2 text-dark-gray dark:text-gray-300">{act.description}</p>
                       <div className="mt-4 flex items-center gap-6 text-sm text-dark-gray dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-4">
                           <span><strong>{act.sectionsCount}</strong> Sections</span>
                           <span><strong>{act.casesLinked}</strong> Cases Linked</span>
                       </div>
                       <div className="mt-4">
                            {/* Fix: Use component from the namespace import. */}
                            <rrd.NavLink to={`/act/${act.slug}`} className="font-semibold text-gold hover:underline flex items-center gap-1">
                                Explore Act <LinkIcon className="w-4 h-4" />
                            </rrd.NavLink>
                       </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ActsPage;