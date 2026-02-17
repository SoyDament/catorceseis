import React, { useState } from 'react';
import { FaCamera, FaCloudUploadAlt, FaCheck } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { v4 as uuidv4 } from 'uuid';

const CHALLENGES = [
    "Selfie con los novios",
    "Foto del trago más rico",
    "Alguien bailando cumbia",
    "Beso apasionado",
    "Foto grupal en la mesa",
    "El mejor outfit de la noche"
];

const PhotoChallenge = () => {
    const [currentChallenge, setCurrentChallenge] = useState(CHALLENGES[0]);
    const [uploading, setUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        setUploadSuccess(false);

        try {
            // 1. Upload to Cloudinary
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'unsigned_preset');
            formData.append('cloud_name', import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
            formData.append('folder', 'wedding_gallery');
            formData.append('public_id', `wedding_${uuidv4()}`);

            // NOTE: Using unauthenticated upload for demo simplicty. 
            // In production, you might want to use signed uploads.
            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );

            if (!response.ok) throw new Error('Cloudinary upload failed');
            const data = await response.json();

            // 2. Save metadata to Firestore
            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'wedding_photos'), {
                url: data.secure_url,
                challenge: currentChallenge,
                uploadedBy: guestName,
                createdAt: serverTimestamp(),
            });

            setUploadSuccess(true);

            // New Challenge after delay
            setTimeout(() => {
                setUploadSuccess(false);
                const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
                setCurrentChallenge(randomChallenge);
            }, 3000);

        } catch (error) {
            console.error("Upload failed", error);
            alert("Error al subir la foto. Verifica tu conexión.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-gradient-to-br from-party-accent/20 to-party-neon/20 backdrop-blur-md rounded-2xl p-6 border border-party-neon/30 shadow-[0_0_20px_rgba(255,0,127,0.2)] mb-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-party-accent rounded-full text-white shadow-[0_0_15px_rgba(255,0,127,0.5)]">
                    <FaCamera />
                </div>
                <h2 className="text-xl font-bold text-white font-party">Photo Challenge</h2>
            </div>

            <div className="bg-black/40 rounded-xl p-4 mb-4 text-center border border-white/5">
                <p className="text-zinc-400 text-xs uppercase tracking-widest mb-1">Misión Actual</p>
                <p className="text-xl font-bold text-white font-party text-shadow-neon">{currentChallenge}</p>
            </div>

            <AnimatePresence mode="wait">
                {uploading ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center py-4"
                    >
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-party-neon"></div>
                        <p className="text-zinc-400 text-sm mt-2">Subiendo foto...</p>
                    </motion.div>
                ) : uploadSuccess ? (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="text-center py-4 bg-green-500/20 rounded-xl border border-green-500/40"
                    >
                        <FaCheck className="mx-auto text-3xl text-green-400 mb-2" />
                        <p className="text-white font-bold">¡Reto Completado!</p>
                        <p className="text-green-300 text-sm">Próxima misión en breve...</p>
                    </motion.div>
                ) : (
                    <motion.label
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-party-neon/50 rounded-xl cursor-pointer hover:bg-party-neon/10 transition-colors group"
                    >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <FaCloudUploadAlt className="w-10 h-10 text-zinc-400 group-hover:text-party-neon transition-colors mb-2" />
                            <p className="mb-2 text-sm text-zinc-300">
                                <span className="font-semibold text-party-neon">Toca para abrir cámara</span>
                            </p>
                            <p className="text-xs text-zinc-500">o selecciona de la galería</p>
                        </div>
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            capture="environment"
                            onChange={handleFileUpload}
                        />
                    </motion.label>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PhotoChallenge;
