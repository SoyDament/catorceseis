import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GiftSection = () => {
    const [showCbu, setShowCbu] = useState(false);

    return (
        <section className="text-center space-y-6">
            <div className="inline-block p-4 rounded-full border border-invitation-gold/30 mb-4">
                <span className="material-symbols-outlined text-invitation-gold text-3xl">redeem</span>
            </div>

            <h2 className="font-serif text-3xl text-invitation-brown">Regalos</h2>

            <p className="font-serif text-gray-600 italic max-w-lg mx-auto leading-relaxed">
                "Lo más importante para nosotros es contar con su presencia.
                Pero si desean hacernos un regalo, pueden ayudarnos a cumplir nuestros sueños."
            </p>

            <button
                onClick={() => setShowCbu(!showCbu)}
                className="text-invitation-brown border-b border-invitation-brown pb-0.5 text-sm uppercase tracking-widest hover:text-invitation-gold hover:border-invitation-gold transition-colors"
            >
                {showCbu ? 'Ocultar Datos' : 'Ver Datos Bancarios'}
            </button>

            <AnimatePresence>
                {showCbu && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white p-6 rounded shadow-inner max-w-sm mx-auto overflow-hidden"
                    >
                        <p className="text-gray-500 text-xs uppercase tracking-widest mb-4">Transferencia Bancaria</p>
                        <div className="space-y-2 text-sm text-gray-700 font-mono">
                            <p>CBU: 0000003100000000000000</p>
                            <p>Alias: MARIAN.DAMIAN.BODA</p>
                            <p>Titular: Mariana & Damian</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default GiftSection;
