import React from 'react';
import { motion } from 'framer-motion';
import { FaChurch, FaGlassCheers, FaMapMarkerAlt, FaTshirt } from 'react-icons/fa';

const EventDetails = () => {
    return (
        <section className="py-20 px-6 bg-invitation-bg paper-texture relative">
            <div className="max-w-2xl mx-auto space-y-12">

                {/* Ceremony */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white/80 backdrop-blur-sm border border-invitation-gold/20 rounded-xl p-8 shadow-sm text-center"
                >
                    <div className="flex flex-col items-center gap-4 mb-6">
                        <FaChurch className="text-4xl text-invitation-gold" />
                        <h3 className="font-serif text-2xl tracking-[0.2em] text-invitation-text uppercase">Ceremonia</h3>
                    </div>
                    <h4 className="text-xl font-bold text-invitation-text mb-2">Parroquia Sagrado Corazón</h4>
                    <p className="text-invitation-gold font-serif italic text-lg mb-4">20:00 hs</p>
                    <p className="text-gray-500 text-sm mb-8 leading-relaxed max-w-xs mx-auto">
                        Acompañanos en este momento sagrado donde uniremos nuestras vidas ante Dios.
                    </p>
                    <a
                        href="https://maps.app.goo.gl/placeholder"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-invitation-gold text-invitation-gold hover:bg-invitation-gold hover:text-white px-6 py-3 rounded-full transition-all text-xs font-bold tracking-widest uppercase"
                    >
                        <FaMapMarkerAlt /> Ver Mapa
                    </a>
                </motion.div>

                {/* Party */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white/80 backdrop-blur-sm border border-invitation-gold/20 rounded-xl p-8 shadow-sm text-center"
                >
                    <div className="flex flex-col items-center gap-4 mb-6">
                        <FaGlassCheers className="text-4xl text-invitation-gold" />
                        <h3 className="font-serif text-2xl tracking-[0.2em] text-invitation-text uppercase">Fiesta</h3>
                    </div>
                    <h4 className="text-xl font-bold text-invitation-text mb-2">Salón Capilla San José</h4>
                    <p className="text-invitation-gold font-serif italic text-lg mb-4">21:30 hs</p>
                    <p className="text-gray-500 text-sm mb-8 leading-relaxed max-w-xs mx-auto">
                        Después de la ceremonia, festejaremos juntos con cena y baile hasta el amanecer.
                    </p>
                    <a
                        href="https://maps.app.goo.gl/placeholder"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-invitation-gold text-invitation-gold hover:bg-invitation-gold hover:text-white px-6 py-3 rounded-full transition-all text-xs font-bold tracking-widest uppercase"
                    >
                        <FaMapMarkerAlt /> Ver Mapa
                    </a>
                </motion.div>

                {/* Dress Code */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="text-center py-8 border-t border-b border-invitation-gold/10"
                >
                    <FaTshirt className="text-2xl text-invitation-gold mx-auto mb-3" />
                    <h3 className="font-serif text-sm tracking-[0.3em] text-invitation-text uppercase mb-2">Dress Code</h3>
                    <p className="text-xl font-serif italic text-gray-600">Elegante Sport</p>
                </motion.div>

            </div>
        </section>
    );
};

export default EventDetails;
