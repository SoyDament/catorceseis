import React from 'react';
import MusicRequest from '../components/hub/MusicRequest';
import PhotoChallenge from '../components/hub/PhotoChallenge';
import Guestbook from '../components/hub/Guestbook';

const PartyHub = () => {
    const guestName = localStorage.getItem('guestName');

    return (
        <div className="p-4 pt-8 pb-32">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold font-party bg-gradient-to-r from-party-accent to-party-neon bg-clip-text text-transparent mb-2">
                    ¡Hola {guestName}!
                </h1>
                <p className="text-zinc-400 text-sm">Bienvenido al Party Hub de Mariana & Juan</p>
            </div>

            <div className="max-w-md mx-auto space-y-8">
                <PhotoChallenge />
                <MusicRequest />
                <Guestbook />
            </div>
        </div>
    );
};

export default PartyHub;
