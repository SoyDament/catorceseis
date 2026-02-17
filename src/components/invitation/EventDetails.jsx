import React from 'react';
import { motion } from 'framer-motion';

const EventCard = ({ title, location, address, time, mapUrl, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay }}
        className="bg-white p-8 rounded shadow-lg border-t-4 border-invitation-gold relative overflow-hidden group"
    >
        <div className="absolute top-0 right-0 w-24 h-24 bg-invitation-bg rounded-bl-full -mr-12 -mt-12 transition-all group-hover:bg-invitation-gold/20"></div>

        <h3 className="font-serif text-2xl text-invitation-brown mb-2">{title}</h3>
        <p className="text-invitation-brown font-serif italic text-lg mb-6 font-semibold">{time}</p>

        <div className="space-y-4 mb-8">
            <p className="font-bold text-gray-800">{location}</p>
            <p className="text-gray-600 text-sm leading-relaxed max-w-[200px]">{address}</p>
        </div>

        <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-2 border border-invitation-brown text-invitation-brown text-xs uppercase tracking-widest hover:bg-invitation-brown hover:text-white transition-colors"
        >
            Ver Mapa
        </a>
    </motion.div>
);

const EventDetails = () => {
    return (
        <section className="space-y-12">
            <div className="text-center space-y-4">
                <span className="text-invitation-gold uppercase tracking-[0.2em] text-xs">Itinerario</span>
                <h2 className="font-serif text-4xl text-invitation-brown">Celebración</h2>
                <p className="text-gray-500 max-w-md mx-auto italic">
                    Los esperamos para compartir este momento único en nuestras vidas.
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <EventCard
                    title="Ceremonia Religiosa"
                    location="Parroquia Sagrado Corazón de Jesús y Ntra. Sra. del Rosario"
                    address="El Jagüel, Buenos Aires"
                    time="20:00 hs"
                    mapUrl="https://maps.app.goo.gl/61iKsEyQC9mZ2avj9"
                    delay={0.2}
                />
                <EventCard
                    title="Fiesta"
                    location="Salón de San José"
                    address="El Jagüel, Buenos Aires"
                    time="21:30 hs"
                    mapUrl="https://maps.app.goo.gl/8RSfVdb1wvVxvRDs5"
                    delay={0.4}
                />
            </div>
        </section>
    );
};

export default EventDetails;
