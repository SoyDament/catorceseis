import React from 'react';
import CountdownTimer from './CountdownTimer';
import { motion } from 'framer-motion';

const Hero = () => {
    const handleAddToCalendar = () => {
        const eventDate = new Date('2026-05-16T20:00:00');
        const endDate = new Date('2026-05-17T05:00:00');
        const details = "Ceremonia: Parroquia Sagrado Corazón de Jesús\nFiesta: Salón de San José";
        const location = "San Nicolás, Buenos Aires";
        const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=Casamiento+Marian+y+Damian&dates=${eventDate.toISOString().replace(/-|:|\.\d\d\d/g, "")}/${endDate.toISOString().replace(/-|:|\.\d\d\d/g, "")}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}&sf=true&output=xml`;
        window.open(googleCalendarUrl, '_blank');
    };

    return (
        <section className="h-screen relative flex items-center justify-center bg-invitation-bg overflow-hidden">
            {/* Background Texture/Image Overlay */}
            <div className="absolute inset-0 z-0">
                {/* Placeholder for Floral/Autumn Image - Using CSS Gradient + Noise for now */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#EFEBE9_0%,_#D7CCC8_100%)] opacity-80"></div>
                {/* Subtle Floral Pattern Overlay could go here */}

                {/* Decorative Circle/Frame */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] md:w-[60vh] md:h-[60vh] border border-invitation-brown/20 rounded-full animate-spin-slow opacity-30"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] md:w-[50vh] md:h-[50vh] border border-invitation-gold/40 rounded-full animate-reverse-spin-slow opacity-40"></div>
            </div>

            <div className="relative z-10 text-center px-6 space-y-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                >
                    <p className="text-invitation-brown tracking-[0.3em] uppercase text-xs mb-4">Nuestra Boda</p>
                    <h1 className="font-serif text-6xl md:text-8xl text-invitation-brown mb-2 leading-none">Mariana</h1>
                    <span className="font-serif text-4xl text-invitation-gold italic block my-2">&</span>
                    <h1 className="font-serif text-6xl md:text-8xl text-invitation-brown mb-8 leading-none">Damian</h1>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="flex items-center justify-center gap-4 text-invitation-text font-serif italic text-xl"
                >
                    <span className="border-b border-invitation-gold w-12"></span>
                    <span>16 • Mayo • 2026</span>
                    <span className="border-b border-invitation-gold w-12"></span>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 1 }}
                >
                    <CountdownTimer targetDate="2026-05-16T20:00:00" />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1, duration: 0.8 }}
                >
                    <button
                        onClick={handleAddToCalendar}
                        className="mt-8 px-8 py-3 border border-invitation-brown text-invitation-brown hover:bg-invitation-brown hover:text-white transition-all duration-300 uppercase text-xs tracking-widest rounded-full"
                    >
                        Agendar Fecha
                    </button>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 lg:hidden animate-bounce text-invitation-gold/70">
                <span className="material-symbols-outlined">keyboard_arrow_down</span>
            </div>
        </section>
    );
};

export default Hero;
