import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export const useGuests = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        confirmed: 0,
        declined: 0,
        pending: 0,
        totalPeople: 0,
        confirmedPeople: 0
    });

    useEffect(() => {
        const q = query(collection(db, 'guests_whitelist'), orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setGuests(data);

            // Calculate stats
            const newStats = data.reduce((acc, guest) => {
                acc.total++;
                acc.totalPeople += (parseInt(guest.allowedGuests) || 1);

                if (guest.status === 'confirmed') {
                    acc.confirmed++;
                    acc.confirmedPeople += (parseInt(guest.allowedGuests) || 1);
                } else if (guest.status === 'declined') {
                    acc.declined++;
                } else {
                    acc.pending++;
                }
                return acc;
            }, { total: 0, confirmed: 0, declined: 0, pending: 0, totalPeople: 0, confirmedPeople: 0 });

            setStats(newStats);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const addGuest = async (fullName, allowedGuests = 1) => {
        try {
            await addDoc(collection(db, 'guests_whitelist'), {
                fullName,
                allowedGuests: parseInt(allowedGuests),
                status: 'pending', // pending, confirmed, declined
                createdAt: serverTimestamp()
            });
            return true;
        } catch (error) {
            console.error("Error adding guest:", error);
            return false;
        }
    };

    const updateGuest = async (id, data) => {
        try {
            await updateDoc(doc(db, 'guests_whitelist', id), data);
            return true;
        } catch (error) {
            console.error("Error updating guest:", error);
            return false;
        }
    };

    const deleteGuest = async (id) => {
        if (window.confirm('¿Eliminar invitado de la lista?')) {
            try {
                await deleteDoc(doc(db, 'guests_whitelist', id));
                return true;
            } catch (error) {
                console.error("Error deleting guest:", error);
                return false;
            }
        }
        return false;
    };

    return {
        guests,
        loading,
        stats,
        addGuest,
        updateGuest,
        deleteGuest
    };
};
