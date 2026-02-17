import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaperPlane, FaCommentDots } from 'react-icons/fa';

const Guestbook = () => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const q = query(
            collection(db, 'live_messages'),
            orderBy('createdAt', 'asc'),
            limit(50)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMessages(msgs);
            scrollToBottom();
        });

        return () => unsubscribe();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setSending(true);
        try {
            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'live_messages'), {
                text: newMessage,
                sender: guestName,
                createdAt: serverTimestamp()
            });
            setNewMessage('');
        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg flex flex-col h-[400px]">
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-full text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                    <FaCommentDots />
                </div>
                <h2 className="text-xl font-bold text-white font-party">Guestbook en Vivo</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, scale: 0.8, x: -20 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            className={`flex flex-col ${msg.sender === localStorage.getItem('guestName') ? 'items-end' : 'items-start'}`}
                        >
                            <div
                                className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === localStorage.getItem('guestName')
                                    ? 'bg-party-neon text-white rounded-br-none'
                                    : 'bg-zinc-800 text-zinc-200 rounded-bl-none'
                                    }`}
                            >
                                <p className="font-bold text-xs opacity-70 mb-1">{msg.sender}</p>
                                <p>{msg.text}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 bg-black/50 text-white rounded-full px-4 py-2 border border-zinc-700 focus:border-party-neon outline-none text-sm"
                />
                <button
                    type="submit"
                    disabled={sending || !newMessage.trim()}
                    className="bg-party-neon text-white p-2 rounded-full hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                    <FaPaperPlane />
                </button>
            </form>
        </div>
    );
};

export default Guestbook;
