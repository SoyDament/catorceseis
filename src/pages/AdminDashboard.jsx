import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { FaTrash, FaCheck, FaTimes, FaMusic, FaCamera, FaUsers } from 'react-icons/fa';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('rsvps');
    const [stats, setStats] = useState({ confirmados: 0, canciones: 0, fotos: 0 });

    // Data State
    const [rsvps, setRsvps] = useState([]);
    const [music, setMusic] = useState([]);
    const [photos, setPhotos] = useState([]);

    // Fetch Data Real-time
    useEffect(() => {
        const unsubRsvp = onSnapshot(collection(db, 'rsvps'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setRsvps(data);
            setStats(prev => ({ ...prev, confirmados: data.filter(r => r.attendance === 'yes').length }));
        });

        const unsubMusic = onSnapshot(collection(db, 'music_requests'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setMusic(data);
            setStats(prev => ({ ...prev, canciones: data.length }));
        });

        const unsubPhotos = onSnapshot(collection(db, 'wedding_photos'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setPhotos(data);
            setStats(prev => ({ ...prev, fotos: data.length }));
        });

        return () => {
            unsubRsvp();
            unsubMusic();
            unsubPhotos();
        };
    }, []);

    const handleDelete = async (collectionName, id) => {
        if (window.confirm('¿Estás seguro de eliminar este registro?')) {
            await deleteDoc(doc(db, collectionName, id));
        }
    };

    return (
        <div className="pb-20">
            {/* Metrics Cards */}
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Panel de Control</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Confirmados</h3>
                        <p className="text-3xl font-bold mt-1">{stats.confirmados}</p>
                    </div>
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                        <FaUsers size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Fotos Subidas</h3>
                        <p className="text-3xl font-bold mt-1">{stats.fotos}</p>
                    </div>
                    <div className="p-3 bg-pink-100 text-pink-600 rounded-full">
                        <FaCamera size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Canciones</h3>
                        <p className="text-3xl font-bold mt-1">{stats.canciones}</p>
                    </div>
                    <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
                        <FaMusic size={24} />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 mb-6">
                <button
                    onClick={() => setActiveTab('rsvps')}
                    className={`pb-2 px-4 font-medium transition-colors relative ${activeTab === 'rsvps' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    RSVPs
                    {activeTab === 'rsvps' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('music')}
                    className={`pb-2 px-4 font-medium transition-colors relative ${activeTab === 'music' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Música
                    {activeTab === 'music' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('photos')}
                    className={`pb-2 px-4 font-medium transition-colors relative ${activeTab === 'photos' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Galería
                    {activeTab === 'photos' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
            </div>

            {/* Tables */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                {activeTab === 'rsvps' && (
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-600">Nombre</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Asistencia</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Restricciones</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Mensaje</th>
                                <th className="p-4 text-sm font-semibold text-gray-600 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {rsvps.map(rsvp => (
                                <tr key={rsvp.id} className="hover:bg-gray-50">
                                    <td className="p-4 text-gray-800 font-medium">{rsvp.fullName}</td>
                                    <td className="p-4">
                                        {rsvp.attendance === 'yes' ? (
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase">Confirmado</span>
                                        ) : (
                                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase">No asiste</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-gray-600 text-sm">{rsvp.dietaryRestrictions || '-'}</td>
                                    <td className="p-4 text-gray-600 text-sm max-w-xs truncate">{rsvp.message || '-'}</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDelete('rsvps', rsvp.id)} className="text-red-500 hover:text-red-700 p-2">
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {rsvps.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">No hay confirmaciones aún.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'music' && (
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-600">Canción</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Solicitado Por</th>
                                <th className="p-4 text-sm font-semibold text-gray-600 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {music.map(song => (
                                <tr key={song.id} className="hover:bg-gray-50">
                                    <td className="p-4 text-gray-800 font-medium">{song.songTitle}</td>
                                    <td className="p-4 text-gray-600">{song.requestedBy}</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDelete('music_requests', song.id)} className="text-red-500 hover:text-red-700 p-2">
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {music.length === 0 && (
                                <tr>
                                    <td colSpan="3" className="p-8 text-center text-gray-400">No hay solicitudes de música.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'photos' && (
                    <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                        {photos.map(photo => (
                            <div key={photo.id} className="relative group rounded-lg overflow-hidden border border-gray-200">
                                <img src={photo.url} alt="Wedding Challenge" className="w-full h-40 object-cover" />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                    <p className="text-white text-xs font-bold truncate">{photo.uploadedBy}</p>
                                    <p className="text-gray-300 text-[10px] truncate">{photo.challenge}</p>
                                    <button
                                        onClick={() => handleDelete('wedding_photos', photo.id)}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600"
                                    >
                                        <FaTrash size={12} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {photos.length === 0 && (
                            <div className="col-span-full p-8 text-center text-gray-400">No hay fotos subidas.</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
