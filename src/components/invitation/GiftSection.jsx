import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGift, FaCopy, FaCheck } from 'react-icons/fa';

const GiftSection = () => {
    const [copied, setCopied] = useState(false);
    const ALIAS = "soydament.nacion";

    const handleCopy = () => {
        navigator.clipboard.writeText(ALIAS);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="py-20 px-6 bg-invitation-bg paper-texture relative border-t border-invitation-gold/10">
            <div className="max-w-2xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white/60 backdrop-blur-sm border border-invitation-gold/20 rounded-xl p-8 shadow-sm"
                >
                    <div className="flex flex-col items-center gap-4 mb-6">
                        <FaGift className="text-3xl text-invitation-gold" />
                        <h3 className="font-serif text-xl tracking-[0.2em] text-invitation-text uppercase">Regalos</h3>
                    </div>

                    <p className="text-gray-500 text-sm mb-8 italic leading-relaxed font-serif max-w-md mx-auto">
                        "Tu presencia es nuestro mejor regalo, pero si deseas hacernos un presente, puedes colaborar con nuestra luna de miel."
                    </p>

                    <div className="bg-invitation-bg rounded-lg p-6 mb-6 border border-dashed border-invitation-gold/30 inline-block w-full max-w-sm">
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-2">Alias Bancario</p>
                        <p className="text-xl md:text-2xl font-serif font-bold text-invitation-text tracking-wider">{ALIAS}</p>
                    </div>

                    <button
                        onClick={handleCopy}
                        className="w-full max-w-sm bg-invitation-gold text-white hover:bg-invitation-gold/90 transition-all py-3 rounded-lg flex items-center justify-center gap-2 font-bold shadow-lg shadow-invitation-gold/20 text-xs tracking-widest uppercase mx-auto"
                    >
                        {copied ? <FaCheck /> : <FaCopy />}
                        {copied ? "COPIADO" : "COPIAR ALIAS"}
                    </button>
                    {copied && <p className="text-invitation-gold text-xs mt-3 animate-pulse">¡Alias copiado al portapapeles!</p>}
                </motion.div>
            </div>
        </section>
    );
};

export default GiftSection;
