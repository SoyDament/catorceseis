import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { v4 as uuidv4 } from 'uuid';

export const usePhotos = () => {
    const [photos, setPhotos] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    // Event Date Logic
    const EVENT_DATE = new Date('2026-05-16T00:00:00');
    const now = new Date();
    const isEventStarted = now >= EVENT_DATE;

    // Load Photos
    useEffect(() => {
        const q = collection(db, 'wedding_photos');
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const loadedPhotos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // Client-side sort (descending)
            loadedPhotos.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setPhotos(loadedPhotos);
        });
        return () => unsubscribe();
    }, []);

    const uploadPhoto = async (file, challengeText) => {
        if (!file) return;

        setUploading(true);
        setUploadSuccess(false);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'unsigned_preset');
            formData.append('cloud_name', import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
            formData.append('folder', 'wedding_gallery');
            formData.append('public_id', `wedding_${uuidv4()}`);

            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
                { method: 'POST', body: formData }
            );

            if (!response.ok) throw new Error('Cloudinary upload failed');
            const data = await response.json();

            const guestName = localStorage.getItem('guestName') || 'Anónimo';
            await addDoc(collection(db, 'wedding_photos'), {
                url: data.secure_url,
                challenge: challengeText || 'General',
                uploadedBy: guestName,
                createdAt: serverTimestamp(),
            });

            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
            return true;

        } catch (error) {
            console.error("Upload failed", error);
            alert("Error al subir la foto."); // Simple alert for now, can be improved
            return false;
        } finally {
            setUploading(false);
        }
    };

    return {
        photos,
        uploading,
        uploadSuccess,
        uploadPhoto,
        isEventStarted
    };
};
