import React, { useState } from 'react';
import { FaTrash, FaCheck, FaTimes, FaMusic, FaCamera, FaUsers, FaComment, FaUtensils, FaDatabase, FaPlus, FaEdit } from 'react-icons/fa';
import { useAdminData } from '../hooks/useAdminData';
import { useGuests } from '../hooks/useGuests';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('rsvps');
    const { stats: generalStats, rsvps, music, photos, messages, deleteItem } = useAdminData();
    const { guests, stats: guestStats, addGuest, deleteGuest, updateGuest, loading: loadingGuests } = useGuests();

    // Guest Form State
    const [newGuestName, setNewGuestName] = useState('');
    const [newGuestCount, setNewGuestCount] = useState(1);
    const [editingGuest, setEditingGuest] = useState(null); // ID of guest being edited

    const handleAddGuest = async (e) => {
        e.preventDefault();
        if (!newGuestName.trim()) return;

        await addGuest(newGuestName, newGuestCount);
        setNewGuestName('');
        setNewGuestCount(1);
    };

    const handleUpdateGuest = async (id, field, value) => {
        await updateGuest(id, { [field]: value });
        setEditingGuest(null);
    };

    // Helper Card Component
    const Card = ({ children, onDelete }) => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative flex flex-col gap-2 hover:shadow-md transition-shadow">
            {onDelete && (
                <button
                    onClick={onDelete}
                    className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                    <FaTrash size={14} />
                </button>
            )}
            {children}
        </div>
    );

    const StatCard = ({ title, value, subvalue, icon, color }) => (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">{title}</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold text-gray-800">{value}</p>
                    {subvalue && <p className="text-xs text-brand-burgundy font-semibold">{subvalue}</p>}
                </div>
            </div>
            <div className={`p-3 rounded-full ${color} bg-opacity-10 text-${color.split('-')[1]}-500`}>
                {icon}
            </div>
        </div>
    );

    return (
        <div className="pb-20 min-h-screen bg-gray-50 p-4 font-sans text-brand-brown-dark">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Panel de Control</h1>
                <p className="text-sm text-gray-500">Gestión en tiempo real</p>
            </header>

            {/* Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <StatCard
                    title="Confirmados"
                    value={guestStats.confirmedPeople}
                    subvalue={`de ${guestStats.totalPeople} invitados`}
                    icon={<FaCheck />}
                    color="bg-green-500"
                />
                <StatCard
                    title="Fotos"
                    value={generalStats.fotos}
                    icon={<FaCamera />}
                    color="bg-pink-500"
                />
                <StatCard
                    title="Canciones"
                    value={generalStats.canciones}
                    icon={<FaMusic />}
                    color="bg-purple-500"
                />
                <StatCard
                    title="Mensajes"
                    value={generalStats.mensajes}
                    icon={<FaComment />}
                    color="bg-emerald-500"
                />
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
                {[
                    { id: 'database', label: 'Base de Datos', icon: <FaDatabase /> },
                    { id: 'rsvps', label: 'RSVPs (Viejo)', icon: <FaUsers /> },
                    { id: 'music', label: 'Música', icon: <FaMusic /> },
                    { id: 'photos', label: 'Galería', icon: <FaCamera /> },
                    { id: 'messages', label: 'Mensajes', icon: <FaComment /> }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all
                            ${activeTab === tab.id
                                ? 'bg-brand-burgundy text-white shadow-lg shadow-brand-burgundy/20'
                                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-100'}`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

                {/* DATABASE TAB (NEW) */}
                {activeTab === 'database' && (
                    <div className="col-span-1 md:col-span-2 lg:col-span-3 space-y-6">
                        {/* Add Guest Form */}
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <FaPlus className="text-brand-burgundy" size={12} /> Agregar Invitado
                            </h3>
                            <form onSubmit={handleAddGuest} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Nombre Completo (Ej: Juan Perez)"
                                    value={newGuestName}
                                    onChange={e => setNewGuestName(e.target.value)}
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm focus:outline-none focus:border-brand-burgundy"
                                />
                                <select
                                    value={newGuestCount}
                                    onChange={e => setNewGuestCount(e.target.value)}
                                    className="p-2 border border-gray-200 rounded text-sm focus:outline-none focus:border-brand-burgundy w-20"
                                >
                                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} pax</option>)}
                                </select>
                                <button type="submit" className="bg-brand-burgundy text-white px-4 py-2 rounded text-sm font-bold hover:bg-brand-brown-dark transition-colors">
                                    Agregar
                                </button>
                            </form>
                        </div>

                        {/* Guest List */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs">
                                        <tr>
                                            <th className="px-4 py-3">Nombre</th>
                                            <th className="px-4 py-3">Cant.</th>
                                            <th className="px-4 py-3">Estado</th>
                                            <th className="px-4 py-3 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {guests.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="px-4 py-8 text-center text-gray-400">
                                                    No hay invitados cargados.
                                                </td>
                                            </tr>
                                        ) : (
                                            guests.map(guest => (
                                                <tr key={guest.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium text-gray-800">
                                                        {editingGuest === guest.id ? (
                                                            <input
                                                                defaultValue={guest.fullName}
                                                                autoFocus
                                                                onBlur={(e) => handleUpdateGuest(guest.id, 'fullName', e.target.value)}
                                                                onKeyDown={(e) => e.key === 'Enter' && handleUpdateGuest(guest.id, 'fullName', e.currentTarget.value)}
                                                                className="border p-1 rounded w-full"
                                                            />
                                                        ) : (
                                                            guest.fullName
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        {guest.allowedGuests}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase
                                                            ${guest.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                                guest.status === 'declined' ? 'bg-red-100 text-red-700' :
                                                                    'bg-yellow-100 text-yellow-700'}`}>
                                                            {guest.status === 'confirmed' ? 'Confirmado' :
                                                                guest.status === 'declined' ? 'No Asiste' : 'Pendiente'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right flex justify-end gap-2">
                                                        <button
                                                            onClick={() => setEditingGuest(guest.id)}
                                                            className="text-blue-400 hover:text-blue-600 p-1"
                                                            title="Editar Nombre"
                                                        >
                                                            <FaEdit />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteGuest(guest.id)}
                                                            className="text-gray-300 hover:text-red-500 p-1"
                                                            title="Eliminar"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* OTHER TABS (Existing) */}
                {activeTab === 'rsvps' && (
                    <>
                        {rsvps.map(rsvp => (
                            <Card key={rsvp.id} onDelete={() => deleteItem('rsvps', rsvp.id)}>
                                <div className="flex justify-between items-start pr-8">
                                    <div>
                                        <h3 className="font-bold text-gray-800">{rsvp.fullName}</h3>
                                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold mt-1 ${rsvp.attendance === 'yes' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {rsvp.attendance === 'yes' ? <FaCheck size={10} /> : <FaTimes size={10} />}
                                            {rsvp.attendance === 'yes' ? 'Confirmado' : 'No Asiste'}
                                        </div>
                                    </div>
                                </div>
                                {(rsvp.dietaryRestrictions || rsvp.message) && (
                                    <div className="bg-gray-50 p-2 rounded text-xs text-gray-600 space-y-1 mt-1">
                                        {rsvp.dietaryRestrictions && (
                                            <p className="flex items-center gap-1"><FaUtensils size={10} className="text-orange-400" /> {rsvp.dietaryRestrictions}</p>
                                        )}
                                        {rsvp.message && (
                                            <p className="italic">"{rsvp.message}"</p>
                                        )}
                                    </div>
                                )}
                            </Card>
                        ))}
                    </>
                )}

                {activeTab === 'music' && (
                    <>
                        {music.map(song => (
                            <Card key={song.id} onDelete={() => deleteItem('music_requests', song.id)}>
                                <div className="flex gap-3">
                                    {song.thumbnail ? (
                                        <img src={song.thumbnail} alt="thumb" className="w-16 h-16 object-cover rounded-lg bg-gray-200 shrink-0" />
                                    ) : (
                                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-300">
                                            <FaMusic />
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold text-gray-800 text-sm truncate">{song.songTitle}</h3>
                                        <p className="text-gray-500 text-xs truncate">{song.artist}</p>
                                        {/* TODO: Add 'requestedBy' when available in useAdminData */}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </>
                )}

                {activeTab === 'photos' && (
                    <>
                        {photos.map(photo => (
                            <div key={photo.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative group">
                                <img src={photo.url} alt="Wedding" className="w-full h-48 object-cover" loading="lazy" />
                                <button
                                    onClick={() => deleteItem('wedding_photos', photo.id)}
                                    className="absolute top-2 right-2 bg-white/90 text-red-500 p-2 rounded-full shadow-sm hover:bg-red-500 hover:text-white transition-all"
                                >
                                    <FaTrash size={12} />
                                </button>
                                <div className="p-3">
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-0.5">{photo.challenge}</p>
                                    <p className="text-xs text-brand-burgundy">Subido por {photo.uploadedBy}</p>
                                </div>
                            </div>
                        ))}
                    </>
                )}

                {activeTab === 'messages' && (
                    <>
                        {messages.map(msg => (
                            <Card key={msg.id} onDelete={() => deleteItem('live_messages', msg.id)}>
                                <p className="text-gray-800 text-sm italic font-serif leading-relaxed mb-3">"{msg.text}"</p>
                                <div className="flex items-center gap-2 mt-auto">
                                    <div className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-100">
                                        De: {msg.sender}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </>
                )}
            </div>

            {/* Empty States */}
            {((activeTab === 'rsvps' && rsvps.length === 0) ||
                (activeTab === 'music' && music.length === 0) ||
                (activeTab === 'photos' && photos.length === 0) ||
                (activeTab === 'messages' && messages.length === 0)) && (
                    <div className="text-center py-20 text-gray-400">
                        <p>No hay datos en esta sección aún.</p>
                    </div>
                )}
        </div>
    );
};

export default AdminDashboard;
