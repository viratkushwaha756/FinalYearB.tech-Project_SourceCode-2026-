import React from 'react';
import './AboutUs.css';

const AboutUs = () => {
  // ----- LEADERSHIP : Founder & Directors (CEO, COO, etc) -----
  const leadership = [
    {
      src: '/images/as.jpg',
      name: 'Mr. Ashpak Mujawar',
      role: 'Chairman & Managing Director',
      message: 'Since 2017, IntelliHOST has been redefining hospitality by delivering quality, comfort, and customer-centric living experiences. Our vision is to create spaces that inspire growth and belonging.'
    },
    {
      src: '/images/nadim.jpg',
      name: 'Mr. Nadeem Shaikh',
      role: 'Chief Operating Officer (COO)',
      message: 'Operational excellence and service innovation drive our success. We continuously refine our processes to enhance resident satisfaction and experience.'
    },
    {
      src: '/images/aj.jpg',
      name: 'Adv. Mr. Ajinkay Patil',
      role: 'Legal Advisor',
      message: 'Integrity and transparency are the pillars of our organization. We ensure every partnership and agreement reflects trust and accountability.'
    },
    {
      src: '/images/sh.jpg',
      name: 'Mr. Shubham Shrike',
      role: 'Chief Maintenance Officer (CMO)',
      message: 'Maintaining premium living standards is our responsibility. Every IntelliHOST property reflects our commitment to quality and reliability.'
    },
  ];


  // ----- COMMUNITY TEAM (operational heads, as provided) -----
  const communityTeam = [
    { src: '/images/rh.jpg', name: 'Sohel', role: 'Social Media Head' },
    { src: '/images/e1.jpg', name: 'Kiran Shinde', role: 'Pune City Head' },
    { src: '/images/e2.jpg', name: 'Ganesh Telang', role: 'Recruitment Head' },
    { src: '/images/om.jpg', name: 'Omkar Gawade', role: 'Central Auditor' },
  ];


  // ----- PROPERTY GALLERY (attractive, premium) -----
  const propertyImages = [
    { src: '/images/p1.jpg', alt: 'Premium Room', title: 'Premium Rooms' },
    { src: '/images/p2.jpg', alt: 'Modern Living Space', title: 'Modern Design' },
    { src: '/images/p3.jpg', alt: 'Cozy Interior', title: 'Cozy Interior' },
    { src: '/images/p4.jpg', alt: 'Spacious Room', title: 'Spacious Living' },
    { src: '/images/p5.jpg', alt: 'Beautiful Property', title: 'Beautiful Property' },
    { src: '/images/p1.jpg', alt: 'Comfortable Accommodation', title: 'Premium Rooms' },
    { src: '/images/p2.jpg', alt: 'Modern Living Space', title: 'Modern Design' },
    { src: '/images/p3.jpg', alt: 'Cozy Interior', title: 'Cozy Interior' },
  ];

  // ----- CORE PILLARS (no emoji) -----
  const pillars = [
    { title: 'Verified Properties', description: 'Every property rigorously authenticated for quality and trust.' },
    { title: 'Zero Brokerage', description: 'Direct owner connect. Significant savings, complete transparency.' },
    { title: 'Safe & Secure', description: 'End‑to‑end secure payments and verified partners.' },
    { title: 'Instant Booking', description: 'QR‑based process. Confirm your stay in seconds.' },
    { title: '24/7 Concierge', description: 'Round‑the‑clock support, because we never sleep.' },
    { title: 'Precision Match', description: 'Smart algorithm to find your ideal space, fast.' },
  ];

  return (
    <div className="about-us-page">

      {/* ---------- HERO: TEXT LEFT / EVITA PERONI RIGHT ---------- */}
      <div className="hero-section">
        <div className="container hero-container">
          <div className="hero-text">
            <h1 className="hero-title">IntelliHost</h1>
            <p className="hero-subtitle">
              IntelliHost is a trusted accommodation platform founded in 2017 with a clear mission: to transform student and professional living through a perfect blend of security, community, and modern design. We connect residents with verified, high-quality properties across multiple cities, eliminating brokerage and ensuring transparent dealings. Our properties feature premium amenities, 24/7 support, and thoughtfully designed spaces that foster both privacy and community interaction. With over 10,000 residents hosted and thousands of verified beds, IntelliHost has become the preferred choice for those seeking a seamless, safe, and enriching living experience. Whether you're a student looking for a comfortable room or a professional needing a convenient base, IntelliHost delivers a home that adapts to your lifestyle.


            </p>
          </div>
          <div className="hero-image">
            <img src="/images/pg2.jpeg" alt="EVITA PERONI – PROVOGUE" />
          </div>
        </div>
      </div>

      <div className="container">

        {/* ---------- FOUNDER & DIRECTORS (with personal messages) ---------- */}
        <div className="leadership-section">
          <h2>Founder & Directors</h2>
          <div className="leadership-grid">
            {leadership.map((person, idx) => (
              <div className="leader-card" key={idx}>
                <div className="leader-image">
                  <img src={person.src} alt={person.name} />
                </div>
                <div className="leader-info">
                  <h3>{person.name}</h3>
                  <p className="leader-role">{person.role}</p>
                  <p className="leader-message">“{person.message}”</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- COMMUNITY TEAM ---------- */}
        <div className="community-section">
          <h2>Community Leadership</h2>
          <p className="community-quote">
            “Hard work is not just a value, it's a way of life — each member contributes with unwavering dedication.”
          </p>
          <div className="community-grid">
            {communityTeam.map((person, idx) => (
              <div className="community-card" key={idx}>
                <img src={person.src} alt={person.name} />
                <h4>{person.name}</h4>
                <p>{person.role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- CORE PILLARS (no emoji) ---------- */}
        <div className="pillars-section">
          <h2>The IntelliHost Standard</h2>
          <div className="pillars-grid">
            {pillars.map((pillar, i) => (
              <div className="pillar-card" key={i}>
                <h4>{pillar.title}</h4>
                <p>{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- PROPERTY GALLERY (attractive, 8 images) ---------- */}
        <div className="gallery-section">
          <h2>Our Residences</h2>
          <div className="gallery-grid">
            {propertyImages.map((img, idx) => (
              <div className="gallery-item" key={idx}>
                <img src={img.src} alt={img.alt} />
                <div className="gallery-overlay">
                  <span>{img.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- METRICS / IMPACT (clean, numerical) ---------- */}
        <div className="metrics-section">
          <div className="metrics-grid">
            <div className="metric-item">
              <span className="metric-number">10,000+</span>
              <span className="metric-label">Residents Hosted</span>
            </div>
            <div className="metric-item">
              <span className="metric-number">5,000+</span>
              <span className="metric-label">Verified Beds</span>
            </div>
            <div className="metric-item">
              <span className="metric-number">4</span>
              <span className="metric-label">Cities</span>
            </div>
            <div className="metric-item">
              <span className="metric-number">₹50L+</span>
              <span className="metric-label">Brokerage Saved</span>
            </div>
          </div>
        </div>

        {/* ---------- CLOSING CTA ---------- */}
        <div className="cta-section">
          <h3>Begin your stay with IntelliHost</h3>
          <p>Verified properties. Direct owner contact. Zero brokerage.</p>
          <div className="cta-group">
            <a href="/properties" className="btn btn-primary">Explore properties</a>
            <a href="/contact-us" className="btn btn-secondary">Contact team</a>
          </div>
        </div>

      </div> {/* end container */}
    </div>
  );
};

export default AboutUs;