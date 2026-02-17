import React from 'react';
import { motion } from 'framer-motion';
import { FaInstagram, FaWhatsapp, FaHeart } from 'react-icons/fa';
import { MdBrush, MdPhotoCamera, MdBook, MdPrint } from 'react-icons/md';

const Landing = () => {
    return (
        <div className="min-h-screen bg-brand-beige text-brand-brown-dark font-sans selection:bg-brand-tan selection:text-brand-burgundy overflow-x-hidden">

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-beige/90 backdrop-blur-sm border-b border-brand-brown-medium/10">
                <div className="flex items-center justify-between px-6 h-20 max-w-4xl mx-auto">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-brand-burgundy rounded-full flex items-center justify-center text-brand-beige font-serif font-bold text-sm border-2 border-brand-tan shadow-sm">
                            14.6
                        </div>
                        <span className="font-serif text-xl font-bold tracking-tight text-brand-brown-dark">
                            14,6 <span className="text-brand-burgundy text-xs uppercase tracking-widest font-sans ml-1">Papelería</span>
                        </span>
                    </div>
                    <a
                        href="https://wa.me/5491125421366"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:flex items-center gap-2 text-brand-burgundy font-bold text-sm uppercase tracking-widest hover:text-brand-brown-dark transition-colors"
                    >
                        <FaWhatsapp className="text-lg" /> Contactar
                    </a>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative pt-32 pb-20 px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-3xl mx-auto relative z-10"
                >
                    <div className="inline-block mb-6 px-4 py-1 rounded-full bg-brand-tan/30 text-brand-brown-dark text-xs font-bold tracking-[0.2em] uppercase border border-brand-tan">
                        Emprendimiento Católico
                    </div>
                    <h1 className="font-serif text-5xl md:text-7xl text-brand-burgundy mb-6 leading-tight">
                        Creamos lo que <br /> <span className="italic text-brand-brown-medium">tu mente desea.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-brand-brown-dark/80 max-w-xl mx-auto mb-10 leading-relaxed">
                        Agendas personalizadas, cuadernos, impresión, fotografía y stickers.
                        Diseñamos con el corazón para organizar tu vida y tu fe.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href="https://wa.me/5491125421366"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-4 bg-brand-burgundy text-brand-beige rounded-full font-bold text-sm tracking-widest uppercase shadow-lg shadow-brand-burgundy/20 hover:bg-brand-brown-dark transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <FaWhatsapp className="text-lg" /> Hablemos por WhatsApp
                        </motion.a>
                        <a
                            href="https://instagram.com/somos14.6"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-4 bg-white text-brand-brown-dark rounded-full font-bold text-sm tracking-widest uppercase border border-brand-tan hover:bg-brand-tan/20 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <FaInstagram className="text-xl" /> @somos14.6
                        </a>
                    </div>
                </motion.div>

                {/* Decorative Circles */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-tan/20 rounded-full blur-[80px] -z-10 pointer-events-none"></div>
            </header>

            {/* Services Grid */}
            <section className="py-20 px-6 bg-white border-t border-brand-tan/20">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="font-serif text-3xl text-brand-brown-dark mb-4">Nuestros Productos</h2>
                        <div className="w-16 h-1 bg-brand-burgundy mx-auto rounded-full"></div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { icon: <MdBook />, title: "Agendas", desc: "Personalizadas a tu gusto" },
                            { icon: <MdBrush />, title: "Diseño", desc: "Papelería única y creativa" },
                            { icon: <MdPhotoCamera />, title: "Fotografía", desc: "Impresión de alta calidad" },
                            { icon: <MdPrint />, title: "Stickers", desc: "Para decorar todo" },
                        ].map((item, index) => (
                            <motion.div
                                key={index}
                                whileHover={{ y: -5 }}
                                className="p-6 rounded-2xl bg-brand-beige/30 border border-brand-tan/30 text-center hover:shadow-lg transition-all group"
                            >
                                <div className="w-12 h-12 mx-auto bg-brand-white rounded-full flex items-center justify-center text-brand-burgundy text-2xl mb-4 shadow-sm group-hover:scale-110 transition-transform">
                                    {item.icon}
                                </div>
                                <h3 className="font-serif font-bold text-brand-brown-dark mb-2">{item.title}</h3>
                                <p className="text-xs text-brand-brown-medium uppercase tracking-wider">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About / Joke Section */}
            <section className="py-20 px-6 bg-brand-brown-dark text-brand-beige text-center relative overflow-hidden">
                <div className="max-w-2xl mx-auto relative z-10">
                    <FaHeart className="mx-auto text-3xl text-brand-tan mb-6 animate-pulse-slow" />
                    <h2 className="font-serif text-3xl md:text-4xl mb-6">¿Por qué 14,6?</h2>
                    <p className="text-lg italic font-serif leading-relaxed opacity-90 mb-8">
                        "El 14 es Mariana y el 6 soy yo (Damián)."
                    </p>
                    <p className="text-sm uppercase tracking-widest text-brand-tan opacity-70">
                        Un equipo unido por la fe y la creatividad
                    </p>
                </div>
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-brand-burgundy/20 rounded-full blur-3xl"></div>
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-brand-burgundy/20 rounded-full blur-3xl"></div>
            </section>

            {/* Footer */}
            <footer className="py-10 bg-brand-beige text-center border-t border-brand-tan/30">
                <p className="text-brand-brown-dark/60 text-xs uppercase tracking-widest font-bold">
                    © 2026 14,6 Papelería & Diseño
                </p>
            </footer>

        </div>
    );
};

export default Landing;
