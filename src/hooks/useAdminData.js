import { useState, useEffect } from 'react';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

export const useAdminData = () => {
    const [stats, setStats] = useState({ confirmados: 0, canciones: 0, fotos: 0, mensajes: 0 });
    const [rsvps, setRsvps] = useState([]);
    const [music, setMusic] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const unsubRsvp = onSnapshot(collection(db, 'rsvps'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setRsvps(data);
            setStats(prev => ({ ...prev, confirmados: data.filter(r => r.attendance === 'yes').length }));
        });

        const unsubMusic = onSnapshot(collection(db, 'music_requests'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setMusic(data);
            setStats(prev => ({ ...prev, canciones: data.length }));
        });

        const unsubPhotos = onSnapshot(collection(db, 'wedding_photos'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setPhotos(data);
            setStats(prev => ({ ...prev, fotos: data.length }));
        });

        const unsubMessages = onSnapshot(collection(db, 'live_messages'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setMessages(data);
            setStats(prev => ({ ...prev, mensajes: data.length }));
        });

        return () => {
            unsubRsvp();
            unsubMusic();
            unsubPhotos();
            unsubMessages();
        };
    }, []);

    const deleteItem = async (collectionName, id) => {
        if (window.confirm('¿Estás seguro de eliminar este registro?')) {
            try {
                await deleteDoc(doc(db, collectionName, id));
                return true;
            } catch (error) {
                console.error("Error deleting item", error);
                return false;
            }
        }
        return false;
    };

    return {
        stats,
        rsvps,
        music,
        photos,
        messages,
        deleteItem
    };
};
