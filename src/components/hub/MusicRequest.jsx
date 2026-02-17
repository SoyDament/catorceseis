import React, { useState, useEffect } from 'react';
import { FaMusic, FaSearch, FaCheck } from 'react-icons/fa';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { motion, AnimatePresence } from 'framer-motion';

// Mock YouTube API response simulation
const searchYouTube = async (query) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                { id: '1', title: `${query} (Official Video)`, artist: 'Unknown Artist' },
                { id: '2', title: `${query} - Remix`, artist: 'DJ Wedding' },
                { id: '3', title: `Best of ${query}`, artist: 'Compilation' },
            ]);
        }, 500);
    });
};

const MusicRequest = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [requestStatus, setRequestStatus] = useState(null); // 'success' | 'error' | null

    // Debounce logic
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim().length > 2) {
                setIsSearching(true);
                const data = await searchYouTube(query);
                setResults(data);
                setIsSearching(false);
            } else {
                setResults([]);
            }
        }, 800);

        return () => clearTimeout(timer);
    }, [query]);

    const handleRequest = async (songTitle) => {
        try {
            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'music_requests'), {
                songTitle,
                requestedBy: guestName,
                createdAt: serverTimestamp(),
                status: 'pending' // pending, approved, played
            });
            setRequestStatus('success');
            setTimeout(() => setRequestStatus(null), 3000);
            setQuery('');
            setResults([]);
        } catch (error) {
            console.error("Error requesting song:", error);
            setRequestStatus('error');
        }
    };

    return (
        <div className="bg-zinc-900/80 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg mb-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-party-neon rounded-full text-white shadow-[0_0_15px_rgba(123,44,191,0.5)]">
                    <FaMusic />
                </div>
                <h2 className="text-xl font-bold text-white font-party">Pide tu Música</h2>
            </div>

            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Busca canción o artista..."
                    className="w-full bg-black/50 text-white rounded-xl py-3 pl-10 pr-4 border border-zinc-700 focus:border-party-accent outline-none placeholder-zinc-500 transition-all font-sans"
                />
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>

            <div className="mt-4 space-y-2">
                {isSearching && (
                    <div className="text-center text-zinc-500 text-sm py-2">Buscando ritmos...</div>
                )}

                <AnimatePresence>
                    {results.map((song) => (
                        <motion.div
                            key={song.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            onClick={() => handleRequest(song.title)}
                            className="flex items-center justify-between bg-zinc-800/50 p-3 rounded-lg hover:bg-zinc-700/50 cursor-pointer transition-colors border border-transparent hover:border-party-neon/30"
                        >
                            <div>
                                <p className="text-white font-medium text-sm">{song.title}</p>
                                <p className="text-xs text-zinc-400">{song.artist}</p>
                            </div>
                            <button className="text-party-neon text-xs font-bold uppercase tracking-wider px-2 py-1 bg-party-neon/10 rounded">
                                Pedir
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {requestStatus === 'success' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center justify-center gap-2 bg-green-500/20 text-green-400 p-3 rounded-xl border border-green-500/30"
                    >
                        <FaCheck />
                        <span className="font-bold">¡Canción enviada al DJ!</span>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default MusicRequest;
