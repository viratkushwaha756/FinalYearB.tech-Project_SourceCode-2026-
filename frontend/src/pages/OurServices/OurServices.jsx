import React from 'react';
import './OurServices.css';

const OurServices = () => {
  // ----- ROOM SERVICES (r1, r2, r3, r4) -----
  const roomServices = [
    {
      src: '/images/r1.jpg',
      name: 'Deluxe Room',
      occupancy: 'Single sharing',
      description: 'Thoughtfully designed private space with premium furnishings, ample storage, and large windows.',
    },
    {
      src: '/images/r2.jpg',
      name: 'Luxury Room',
      occupancy: 'Couple / Double sharing',
      description: 'Spacious, elegantly appointed room ideal for couples or colleagues seeking comfort and privacy.',
    },
    {
      src: '/images/r3.jpg',
      name: 'Standard Room',
      occupancy: 'Triple sharing',
      description: 'Smart, functional layout with dedicated study area and ergonomic furniture.',
    },
    {
      src: '/images/dr.jpg',
      name: 'Dormitory',
      occupancy: 'Bunker bed',
      description: 'Cost‑effective, community‑focused accommodation without compromising on cleanliness.',
    },
  ];

  // ----- OTHER SERVICES (wi, w2, st, pl, hk, kit, lift, pa) -----
  const otherServices = [
    { src: '/images/wi2.jpeg', title: 'WiFi', description: 'High‑speed internet connectivity throughout the property.' },
    { src: '/images/w2.jpeg', title: 'Washing Machine', description: 'Convenient in‑house washing and laundry services.' },
    { src: '/images/st.jpg', title: 'Silent Study Room', description: 'Dedicated quiet zone for focused work and learning.' },
    { src: '/images/pl.png', title: 'Repair & Maintenance', description: 'Prompt on‑site support for all technical and facility issues.' },
    { src: '/images/hk.jpg', title: 'Housekeeping', description: 'Daily cleaning and upkeep by trained professionals.' },
    { src: '/images/kit.jpg', title: 'Common Kitchen', description: 'Well‑equipped shared kitchen for resident use.' },
    { src: '/images/Lift.jpg', title: 'Lift Services', description: 'Smooth vertical transit across all floors.' },
    { src: '/images/pa.jpg', title: 'Parking Area', description: 'Designated two‑wheeler and four‑wheeler parking.' },
  ];

  // ----- SECURITY SERVICES (CCTV, access, warden, guard) -----
  const securityServices = [
    {
      src: '/images/cc.jpg',
      title: 'CCTV Camera',
      description: 'Restricted access areas with secure entry systems for your protection.',
    },
    {
      src: '/images/door.jpg',
      title: 'Access Door Entry',
      description: 'Our premises are monitored 24/7 for your safety and peace of mind.',
    },
    {
      src: '/images/wa.jpeg',
      title: 'Warden',
      description: 'Restricted access areas with secure entry systems for your protection.',
    },
    {
      src: '/images/se1.jpg',
      title: 'Security Guard',
      description: 'Round‑the‑clock on‑site personnel ensuring complete security.',
    },
  ];

  // ----- ENTERTAINMENT SERVICES (tv, ra, se) -----
  const entertainmentServices = [
    { src: '/images/t1.jpeg', title: 'Television Lounge', description: 'Relax and unwind in our common entertainment area.' },
    { src: '/images/ind.jpg', title: 'Recreation Area', description: 'Indoor games and social spaces for residents.' },
    { src: '/images/ev.jpg', title: 'Special Events', description: 'Regular community gatherings and festive celebrations.' },
    { src: '/images/cr.jpg', title: 'OutDoor games', description: 'Outdoor games and social spaces for residents.' },
  ];

  return (
    <div className="services-page">

      {/* ---------- HERO : minimal, confident ---------- */}
      <div className="services-hero">
        <div className="container">
          <h1>Our Services</h1>
          <p className="hero-subtitle">
            Comfort, security and convenience — thoughtfully integrated into every residence.
          </p>
        </div>
      </div>



      <div className="container">

        {/* ---------- ROOMS SECTION (premium grid) ---------- */}
        <section className="services-section">
          <h2>Our Rooms</h2>
          <div className="rooms-grid">
            {roomServices.map((room, idx) => (
              <div className="room-card" key={idx}>
                <div className="room-image">
                  <img src={room.src} alt={room.name} />
                </div>
                <div className="room-details">
                  <h3>{room.name}</h3>
                  <p className="room-occupancy">{room.occupancy}</p>
                  <p className="room-description">{room.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- OTHER SERVICES (8 items, professional grid) ---------- */}
        <section className="services-section">
          <h2>Essential Amenities</h2>
          <div className="other-grid">
            {otherServices.map((service, idx) => (
              <div className="service-card" key={idx}>
                <div className="service-icon">
                  <img src={service.src} alt={service.title} />
                </div>
                <div className="service-info">
                  <h4>{service.title}</h4>
                  <p>{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- SECURITY & ENTERTAINMENT (combined elegant row) ---------- */}
        <div className="security-entertainment-row">
          {/* Security Services */}
          <div className="security-column">
            <h2>Security</h2>
            <div className="security-grid">
              {securityServices.map((item, idx) => (
                <div className="security-card" key={idx}>
                  <div className="security-image">
                    <img src={item.src} alt={item.title} />
                  </div>
                  <div className="security-content">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Entertainment Services */}
          <div className="entertainment-column">
            <h2>Entertainment</h2>
            <div className="entertainment-grid">
              {entertainmentServices.map((item, idx) => (
                <div className="entertainment-card" key={idx}>
                  <div className="entertainment-image">
                    <img src={item.src} alt={item.title} />
                  </div>
                  <div className="entertainment-content">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- CLOSING / TRUST MESSAGE (quiet cta) ---------- */}
        <div className="outro-section">
          <p>
            Every service, every detail — designed to make your stay effortless and comfortable.
          </p>
        </div>

      </div> {/* end container */}
    </div>
  );


};

export default OurServices;