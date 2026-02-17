import React, { useState, useEffect } from 'react';
import MusicRequest from '../components/hub/MusicRequest';
import PhotoChallenge from '../components/hub/PhotoChallenge';
import Guestbook from '../components/hub/Guestbook';
import { motion, AnimatePresence } from 'framer-motion';

const PartyHub = () => {
    const [guestName, setGuestName] = useState(localStorage.getItem('guestName') || '');
    const [showLogin, setShowLogin] = useState(!localStorage.getItem('guestName'));
    const [nameInput, setNameInput] = useState('');

    // Accordion State: 'photos' is open by default
    const [openSection, setOpenSection] = useState('photos');

    const handleLogin = (e) => {
        e.preventDefault();
        if (nameInput.trim()) {
            localStorage.setItem('guestName', nameInput.trim());
            setGuestName(nameInput.trim());
            setShowLogin(false);
        }
    };

    const toggleSection = (section) => {
        setOpenSection(openSection === section ? null : section);
    };

    if (showLogin) {
        return (
            <div className="min-h-screen w-full bg-party-bg flex items-center justify-center px-6 relative overflow-hidden font-party">
                {/* Decorative Glows */}
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[40%] bg-party-neon/20 blur-[100px] rounded-full"></div>
                <div className="absolute bottom-[10%] left-[-10%] w-[50%] h-[40%] bg-party-accent/10 blur-[100px] rounded-full"></div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card p-8 rounded-2xl w-full max-w-md border border-party-neon/30 relative z-10"
                >
                    <h1 className="text-3xl font-bold text-white mb-2 text-center text-shadow-neon">Bienvenido</h1>
                    <p className="text-gray-400 text-center mb-8 text-sm">Ingresa tu nombre para participar.</p>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-party-neon text-xs font-bold uppercase tracking-widest mb-2">Tu Nombre</label>
                            <input
                                type="text"
                                value={nameInput}
                                onChange={(e) => setNameInput(e.target.value)}
                                className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-party-neon focus:ring-1 focus:ring-party-neon outline-none transition-all placeholder:text-gray-600"
                                placeholder="Ej: Juan Pérez"
                                required
                            />
                            <p className="text-[10px] text-gray-500 mt-2 text-center">
                                * Tu nombre solo será visible para los novios.
                            </p>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-party-neon hover:bg-party-neon/90 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(124,18,217,0.4)] transition-all active:scale-95 uppercase tracking-widest text-sm"
                        >
                            Ingresar
                        </button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-party-bg overflow-x-hidden font-party selection:bg-party-neon/30 pb-12">

            {/* Header Section */}
            <header className="px-6 pt-8 pb-6 relative z-10 w-full bg-gradient-to-b from-party-bg via-party-bg to-transparent">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <h1 className="text-3xl font-bold tracking-tight text-white neon-text-purple">
                            Party Hub
                        </h1>
                        <p className="text-party-neon font-medium tracking-wide mt-1 uppercase text-xs">Wedding Edition</p>
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => {
                                localStorage.removeItem('guestName');
                                window.location.reload();
                            }}
                            className="flex items-center justify-center p-2 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Vertical Accordion Navigation */}
            <main className="relative z-10 px-4 flex-1 flex flex-col gap-4 max-w-2xl mx-auto w-full">

                {/* PHOTO SECTION */}
                <section className="glass-card overflow-hidden rounded-2xl border border-white/5">
                    <button
                        onClick={() => toggleSection('photos')}
                        className={`w-full flex items-center justify-between p-5 transition-colors ${openSection === 'photos' ? 'bg-party-neon/10' : 'hover:bg-white/5'}`}
                    >
                        <div className="flex items-center gap-3">
                            <span className={`material-symbols-outlined text-2xl ${openSection === 'photos' ? 'text-party-neon' : 'text-gray-400'}`}>photo_camera</span>
                            <span className={`font-bold text-lg ${openSection === 'photos' ? 'text-white' : 'text-gray-400'}`}>Fotos</span>
                        </div>
                        <span className={`material-symbols-outlined transition-transform duration-300 ${openSection === 'photos' ? 'rotate-180 text-party-neon' : 'text-gray-500'}`}>expand_more</span>
                    </button>
                    <AnimatePresence>
                        {openSection === 'photos' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className="p-2 pt-0">
                                    <PhotoChallenge />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </section>

                {/* MUSIC SECTION */}
                <section className="glass-card overflow-hidden rounded-2xl border border-white/5">
                    <button
                        onClick={() => toggleSection('music')}
                        className={`w-full flex items-center justify-between p-5 transition-colors ${openSection === 'music' ? 'bg-party-neon/10' : 'hover:bg-white/5'}`}
                    >
                        <div className="flex items-center gap-3">
                            <span className={`material-symbols-outlined text-2xl ${openSection === 'music' ? 'text-party-neon' : 'text-gray-400'}`}>music_note</span>
                            <span className={`font-bold text-lg ${openSection === 'music' ? 'text-white' : 'text-gray-400'}`}>Música</span>
                        </div>
                        <span className={`material-symbols-outlined transition-transform duration-300 ${openSection === 'music' ? 'rotate-180 text-party-neon' : 'text-gray-500'}`}>expand_more</span>
                    </button>
                    <AnimatePresence>
                        {openSection === 'music' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className="p-2 pt-0">
                                    <MusicRequest />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </section>

                {/* GUESTBOOK SECTION */}
                <section className="glass-card overflow-hidden rounded-2xl border border-white/5">
                    <button
                        onClick={() => toggleSection('guestbook')}
                        className={`w-full flex items-center justify-between p-5 transition-colors ${openSection === 'guestbook' ? 'bg-party-neon/10' : 'hover:bg-white/5'}`}
                    >
                        <div className="flex items-center gap-3">
                            <span className={`material-symbols-outlined text-2xl ${openSection === 'guestbook' ? 'text-party-neon' : 'text-gray-400'}`}>forum</span>
                            <span className={`font-bold text-lg ${openSection === 'guestbook' ? 'text-white' : 'text-gray-400'}`}>Mensajes</span>
                        </div>
                        <span className={`material-symbols-outlined transition-transform duration-300 ${openSection === 'guestbook' ? 'rotate-180 text-party-neon' : 'text-gray-500'}`}>expand_more</span>
                    </button>
                    <AnimatePresence>
                        {openSection === 'guestbook' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className="p-2 pt-0">
                                    <Guestbook />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </section>

            </main>
        </div>
    );
};

export default PartyHub;
