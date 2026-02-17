import React from 'react';
import Hero from '../components/invitation/Hero';
import EventDetails from '../components/invitation/EventDetails';
import GiftSection from '../components/invitation/GiftSection';
import RsvpForm from '../components/invitation/RsvpForm';

const Invitation = () => {
    return (
        <div className="min-h-screen bg-invitation-bg font-serif text-invitation-text selection:bg-invitation-gold selection:text-white overflow-x-hidden">
            <div className="lg:grid lg:grid-cols-2 lg:h-screen">
                {/* Left Column: Hero (Fixed on Desktop) */}
                <div className="lg:h-screen lg:sticky lg:top-0 lg:overflow-hidden relative shadow-2xl z-10">
                    <Hero />
                </div>

                {/* Right Column: Content (Scrollable on Desktop) */}
                <div className="lg:h-screen lg:overflow-y-auto w-full bg-invitation-bg relative">
                    <div className="max-w-xl mx-auto px-6 py-12 lg:py-20 space-y-16 lg:space-y-24">
                        <EventDetails />

                        <div className="border-t border-invitation-gold/30 pt-16">
                            <GiftSection />
                        </div>

                        <div className="border-t border-invitation-gold/30 pt-16 pb-20">
                            <RsvpForm />
                        </div>

                        <footer className="text-center text-invitation-gold/80 text-xs pb-8">
                            <p>Marian & Damian • 16.05.2026</p>
                        </footer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Invitation;
