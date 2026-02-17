import React from 'react';
import { motion } from 'framer-motion';
import CountdownTimer from './CountdownTimer';

const Hero = () => {
    return (
        <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-12 relative overflow-hidden bg-invitation-bg paper-texture">

            {/* Spiritual Quote */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="mb-12 relative z-10"
            >
                <p className="text-[10px] uppercase tracking-[0.4em] text-invitation-gold font-bold mb-4">Jn 14,6</p>
                <div className="h-[1px] bg-gradient-to-r from-transparent via-invitation-gold to-transparent w-24 mx-auto mb-4 opacity-50"></div>
                <h2 className="text-lg italic text-invitation-text/80 font-serif leading-relaxed max-w-xs mx-auto">
                    "Yo soy el camino, la verdad y la vida"
                </h2>
            </motion.div>

            {/* Couple's Portrait Placeholder */}
            {/* 
            <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.2 }}
                className="relative mb-12 w-48 h-48 mx-auto"
            >
                <div className="absolute inset-0 border border-invitation-gold/20 rounded-full -m-2 scale-105 animate-pulse-slow"></div>
                <div className="w-full h-full rounded-full bg-gray-200 border-4 border-white shadow-xl overflow-hidden">
                   <img src="/placeholder-couple.jpg" alt="Mariana & Damián" className="w-full h-full object-cover opacity-80" />
                </div>
            </motion.div>
            */}

            {/* Names */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="mb-10 relative z-10"
            >
                <h1 className="text-5xl md:text-7xl font-serif italic text-invitation-text tracking-tight leading-tight">
                    Mariana <span className="text-invitation-gold not-italic font-light text-4xl align-middle">&</span> Damián
                </h1>
            </motion.div>

            {/* Date & Location */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="mb-12 relative z-10"
            >
                <div className="h-[1px] bg-gradient-to-r from-transparent via-invitation-gold to-transparent w-48 mx-auto mb-6 opacity-30"></div>
                <p className="text-xl tracking-[0.2em] uppercase font-light text-invitation-text mb-2 font-serif">16 de Mayo 2026</p>
                <p className="text-sm tracking-widest text-invitation-gold font-bold uppercase">Buenos Aires, Argentina</p>
            </motion.div>

            {/* Countdown */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="w-full max-w-md mx-auto"
            >
                <CountdownTimer targetDate="2026-05-16T20:00:00" />
            </motion.div>

        </section>
    );
};

export default Hero;
