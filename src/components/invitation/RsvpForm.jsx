import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const RsvpForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        attendance: 'yes', // 'yes' | 'no'
        dietaryRestrictions: '',
        message: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await addDoc(collection(db, 'rsvps'), {
                ...formData,
                createdAt: serverTimestamp()
            });

            // Save name to localStorage for other parts of the app
            if (formData.attendance === 'yes') {
                localStorage.setItem('guestName', formData.fullName);
            }

            setSubmitted(true);
        } catch (error) {
            console.error("Error submitting RSVP", error);
            alert("Hubo un error al enviar el formulario. Intenta nuevamente.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="bg-white/50 p-8 rounded shadow-lg border border-invitation-gold/20 backdrop-blur-sm">
            <h2 className="font-serif text-3xl text-invitation-brown mb-6 text-center">Confirmación</h2>

            <AnimatePresence mode="wait">
                {submitted ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-6"
                    >
                        {formData.attendance === 'yes' ? (
                            <>
                                <div className="text-5xl mb-4">🎉</div>
                                <h3 className="font-serif text-2xl text-invitation-brown">¡Qué alegría!</h3>
                                <p className="text-gray-600">
                                    Tu lugar está reservado. Ahora empieza la manija...
                                </p>
                                <button
                                    onClick={() => navigate('/fiesta')}
                                    className="inline-block w-full bg-invitation-brown text-white py-4 px-8 rounded uppercase tracking-widest font-bold text-xs hover:bg-invitation-gold transition-colors shadow-lg animate-pulse-slow"
                                >
                                    Ir a la Previa (Party Hub)
                                </button>
                                <p className="text-xs text-gray-500 mt-2">
                                    Pedí música, subí fotos y mirá quién más viene.
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="text-5xl mb-4">😢</div>
                                <h3 className="font-serif text-2xl text-invitation-brown">Te vamos a extrañar</h3>
                                <p className="text-gray-600 italic">
                                    Gracias por avisarnos. Nos vemos en la próxima.
                                </p>
                                <p className="text-xs text-gray-400 mt-8">
                                    Mensaje enviado correctamente.
                                </p>
                            </>
                        )}
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Input */}
                        <div>
                            <label className="block text-invitation-brown text-xs uppercase tracking-widest mb-2 font-bold">
                                Nombre y Apellido
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                required
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Ej: Lionel Messi"
                                className="w-full bg-invitation-bg border-b border-invitation-gold p-3 focus:outline-none focus:border-invitation-brown transition-colors placeholder-gray-400 font-serif"
                            />
                        </div>

                        {/* Attendance Toggle */}
                        <div>
                            <label className="block text-invitation-brown text-xs uppercase tracking-widest mb-3 font-bold">
                                ¿Vas a venir?
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <label className={`cursor-pointer border p-4 text-center transition-all rounded ${formData.attendance === 'yes'
                                    ? 'bg-invitation-brown text-white border-transparent shadow-md'
                                    : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="yes"
                                        checked={formData.attendance === 'yes'}
                                        onChange={handleChange}
                                        className="hidden"
                                    />
                                    <span className="block text-2xl mb-1">👍</span>
                                    <span className="text-xs uppercase tracking-widest font-bold">¡Obvio!</span>
                                </label>

                                <label className={`cursor-pointer border p-4 text-center transition-all rounded ${formData.attendance === 'no'
                                    ? 'bg-stone-500 text-white border-transparent shadow-md'
                                    : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="no"
                                        checked={formData.attendance === 'no'}
                                        onChange={handleChange}
                                        className="hidden"
                                    />
                                    <span className="block text-2xl mb-1">👎</span>
                                    <span className="text-xs uppercase tracking-widest font-bold">No puedo</span>
                                </label>
                            </div>
                        </div>

                        {/* Yes-Only Fields */}
                        <AnimatePresence>
                            {formData.attendance === 'yes' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-6 overflow-hidden"
                                >
                                    <div>
                                        <label className="block text-invitation-brown text-xs uppercase tracking-widest mb-2 font-bold">
                                            Restricciones Alimentarias
                                        </label>
                                        <input
                                            type="text"
                                            name="dietaryRestrictions"
                                            value={formData.dietaryRestrictions}
                                            onChange={handleChange}
                                            placeholder="Ej: Celíaco, Vegano, Alérgico a..."
                                            className="w-full bg-invitation-bg border-b border-invitation-gold p-3 focus:outline-none focus:border-invitation-brown transition-colors placeholder-gray-400 font-serif"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* No-Only Fields (Message) */}
                        <AnimatePresence>
                            {formData.attendance === 'no' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div>
                                        <label className="block text-invitation-brown text-xs uppercase tracking-widest mb-2 font-bold">
                                            Mensaje para los novios
                                        </label>
                                        <textarea
                                            name="message"
                                            rows="3"
                                            value={formData.message}
                                            onChange={handleChange}
                                            placeholder="Alguna dedicatoria..."
                                            className="w-full bg-invitation-bg border-b border-invitation-gold p-3 focus:outline-none focus:border-invitation-brown transition-colors placeholder-gray-400 font-serif resize-none"
                                        ></textarea>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-invitation-brown text-white py-4 mt-4 rounded uppercase tracking-[0.2em] text-xs font-bold hover:bg-invitation-gold transition-all disabled:opacity-50 disabled:cursor-wait"
                        >
                            {submitting ? 'Enviando...' : 'Confirmar Respuesta'}
                        </button>
                    </form>
                )}
            </AnimatePresence>
        </section>
    );
};

export default RsvpForm;
