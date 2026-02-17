import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaExclamationCircle } from 'react-icons/fa';

const RsvpForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        attendance: 'yes', // 'yes' | 'no'
        dietaryRestrictions: '',
        message: ''
    });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [errorMsg, setErrorMsg] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fullName.trim()) {
            setErrorMsg('Por favor ingresa tu nombre completo');
            return;
        }

        setStatus('loading');
        setErrorMsg('');

        try {
            // 1. Save to Firestore
            await addDoc(collection(db, 'rsvps'), {
                ...formData,
                createdAt: serverTimestamp()
            });

            // 2. Local Storage Logic
            if (formData.attendance === 'yes') {
                localStorage.setItem('guestName', formData.fullName);
                // Optional: Save other details if needed
            }

            setStatus('success');
        } catch (error) {
            console.error("Error adding RSVP: ", error);
            setStatus('error');
            setErrorMsg('Hubo un error al enviar tu confirmación. Intenta nuevamente.');
        }
    };

    return (
        <section id="rsvp" className="py-20 px-4 max-w-2xl mx-auto bg-invitation-bg">
            <div className="text-center mb-10">
                <h2 className="text-4xl font-serif text-invitation-gold mb-4">Confirmación de Asistencia</h2>
                <p className="text-invitation-text/80 italic">Por favor confirma tu asistencia antes del 31 de Octubre</p>
            </div>

            <AnimatePresence mode="wait">
                {status === 'success' ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-8 rounded-xl shadow-xl text-center border-t-4 border-invitation-gold"
                    >
                        <div className="text-5xl text-invitation-gold mb-4 flex justify-center">
                            <FaCheck />
                        </div>
                        <h3 className="text-2xl font-serif mb-2">¡Gracias por confirmar!</h3>
                        <p className="mb-6 text-gray-600">
                            {formData.attendance === 'yes'
                                ? 'Nos alegra mucho que nos acompañes en este día especial.'
                                : 'Lamentamos que no puedas venir, pero te tendremos en nuestros corazones.'}
                        </p>
                        {formData.attendance === 'yes' && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/fiesta')}
                                className="bg-invitation-text text-white px-6 py-3 rounded-full font-serif"
                            >
                                Ir a la Fiesta
                            </motion.button>
                        )}
                    </motion.div>
                ) : (
                    <motion.form
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onSubmit={handleSubmit}
                        className="bg-white p-8 rounded-xl shadow-lg border border-invitation-gold/10"
                    >
                        {/* Full Name */}
                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2 font-serif uppercase tracking-wider">
                                Nombre Completo
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Ej. Juan Pérez"
                                className="w-full p-3 border-b-2 border-gray-200 focus:border-invitation-gold outline-none transition-colors bg-transparent"
                                disabled={status === 'loading'}
                            />
                        </div>

                        {/* Attendance */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-700 mb-3 font-serif uppercase tracking-wider">
                                ¿Asistirás?
                            </label>
                            <div className="flex gap-6">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="yes"
                                        checked={formData.attendance === 'yes'}
                                        onChange={handleChange}
                                        className="accent-invitation-gold w-5 h-5 mr-2"
                                    />
                                    <span className="text-lg">¡Sí, confirmo!</span>
                                </label>
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="no"
                                        checked={formData.attendance === 'no'}
                                        onChange={handleChange}
                                        className="accent-gray-400 w-5 h-5 mr-2"
                                    />
                                    <span className="text-lg text-gray-500">No podré asistir</span>
                                </label>
                            </div>
                        </div>

                        {/* Dynamic Fields for YES */}
                        <AnimatePresence>
                            {formData.attendance === 'yes' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden space-y-6 mb-6"
                                >
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 font-serif uppercase tracking-wider">
                                            Restricciones Alimentarias
                                        </label>
                                        <input
                                            type="text"
                                            name="dietaryRestrictions"
                                            value={formData.dietaryRestrictions}
                                            onChange={handleChange}
                                            placeholder="Ej. Vegetariano, Celíaco, Alergias..."
                                            className="w-full p-3 border-b-2 border-gray-200 focus:border-invitation-gold outline-none transition-colors bg-transparent"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Message */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-700 mb-2 font-serif uppercase tracking-wider">
                                Mensaje para los novios
                            </label>
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="¡Déjanos un mensaje con buena onda!"
                                rows="3"
                                className="w-full p-3 border-2 border-gray-100 rounded-lg focus:border-invitation-gold outline-none transition-colors"
                            ></textarea>
                        </div>

                        {/* Error Message */}
                        {errorMsg && (
                            <div className="mb-4 text-red-500 flex items-center gap-2 bg-red-50 p-3 rounded">
                                <FaExclamationCircle />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className="w-full bg-invitation-text text-white py-4 rounded-lg font-serif uppercase tracking-widest hover:bg-invitation-gold transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-xl"
                        >
                            {status === 'loading' ? 'Enviando...' : 'Enviar Confirmación'}
                        </button>
                    </motion.form>
                )}
            </AnimatePresence>
        </section>
    );
};

export default RsvpForm;
