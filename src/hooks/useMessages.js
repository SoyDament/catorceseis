import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';

export const useMessages = () => {
    const [messages, setMessages] = useState([]);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const q = query(
            collection(db, 'live_messages'),
            orderBy('createdAt', 'desc'),
            limit(50) // Limit to last 50 messages for performance
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // Reverse to show newest at bottom if chat style, but for Guestbook usually newest at top is fine.
            // Based on previous code, it seemed to just map them. Let's keep newest first.
            setMessages(msgs);
        });

        return () => unsubscribe();
    }, []);

    const sendMessage = async (text) => {
        if (!text.trim()) return false;

        setSending(true);
        try {
            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'live_messages'), {
                text: text.trim(),
                sender: guestName,
                createdAt: serverTimestamp()
            });
            setSending(false);
            return true;
        } catch (error) {
            console.error("Error sending message:", error);
            setSending(false);
            return false;
        }
    };

    return {
        messages,
        sendMessage,
        sending
    };
};
