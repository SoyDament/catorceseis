import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

// Mock YouTube API response simulation with REALISTIC data
const searchYouTube = async (query) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate realistic search results based on query
            const safeQuery = query.toLowerCase();
            let results = [];

            if (safeQuery.includes('bad bunny')) {
                results = [
                    { id: 'bb1', title: 'Tití Me Preguntó', artist: 'Bad Bunny', thumb: 'https://img.youtube.com/vi/Cr8K88UcO0s/default.jpg' },
                    { id: 'bb2', title: 'Me Porto Bonito', artist: 'Bad Bunny, Chencho Corleone', thumb: 'https://img.youtube.com/vi/saGYMhApaH8/default.jpg' },
                    { id: 'bb3', title: 'Ojitos Lindos', artist: 'Bad Bunny, Bomba Estéreo', thumb: 'https://img.youtube.com/vi/10r9ozshGVE/default.jpg' }
                ];
            } else if (safeQuery.includes('queen')) {
                results = [
                    { id: 'q1', title: 'Bohemian Rhapsody', artist: 'Queen', thumb: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/default.jpg' },
                    { id: 'q2', title: 'Don\'t Stop Me Now', artist: 'Queen', thumb: 'https://img.youtube.com/vi/HgzGwKwLmgM/default.jpg' },
                    { id: 'q3', title: 'Another One Bites the Dust', artist: 'Queen', thumb: 'https://img.youtube.com/vi/rY0WxgSXdEE/default.jpg' }
                ];
            } else {
                // Generic but realistic fallbacks
                results = [
                    { id: '1', title: `${query} (Official Video)`, artist: 'Varios Artistas', thumb: 'https://img.youtube.com/vi/dQw4w9WgXcQ/default.jpg' },
                    { id: '2', title: `${query} - Remix Fiesta`, artist: 'DJ Invitado', thumb: 'https://img.youtube.com/vi/JGwWNGJdvx8/default.jpg' },
                    { id: '3', title: 'Enganchados de Fiesta 2024', artist: 'Mix de Cumbia & Reggaetón', thumb: 'https://img.youtube.com/vi/kj18-12345/default.jpg' },
                ];
            }
            resolve(results);
        }, 500);
    });
};

export const useMusic = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [requestStatus, setRequestStatus] = useState(null); // 'success' | 'error' | null

    // Debounce logic for search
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

    const requestSong = async (song) => {
        try {
            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'music_requests'), {
                songTitle: song.title,
                artist: song.artist,
                thumbnail: song.thumb,
                requestedBy: guestName,
                createdAt: serverTimestamp(),
                status: 'pending'
            });
            setRequestStatus('success');
            setTimeout(() => setRequestStatus(null), 3000);
            setQuery('');
            setResults([]);
            return true;
        } catch (error) {
            console.error("Error requesting song:", error);
            setRequestStatus('error');
            return false;
        }
    };

    return {
        query,
        setQuery,
        results,
        isSearching,
        requestStatus,
        requestSong
    };
};
