import React from 'react';
import Hero from '../components/invitation/Hero';
import EventDetails from '../components/invitation/EventDetails';
import GiftSection from '../components/invitation/GiftSection';
import RsvpForm from '../components/invitation/RsvpForm';

const Invitation = () => {
  return (
    <div className="overflow-hidden">
      <Hero />
      <EventDetails />
      <GiftSection />
      <RsvpForm />
    </div>
  );
};

export default Invitation;
