import React from 'react';
import './MissionVision.css';

const MissionVision = () => {
  return (
    <div className="mission-vision-page">
      <div className="page-title">
        <div className="container">
          <h1>Our Mission & Vision</h1>
        </div>
      </div>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="mission-box">
              <h2>Our Mission</h2>
              <p>
                Our mission is to provide a hassle-free experience for both property seekers and 
                property owners. We aim to connect people with their ideal accommodation while 
                saving time, money, and effort. We strive to eliminate the need for brokers and 
                middlemen, making the process transparent and cost-effective for everyone.
              </p>
              <p>
                We are committed to providing verified properties, excellent customer service, and 
                a platform that makes finding or listing accommodation as simple as possible.
              </p>
            </div>
          </div>
          <div className="col-md-6 mb-4">
            <div className="vision-box">
              <h2>Our Vision</h2>
              <p>
                Our vision is to become India's leading platform for accommodation solutions, 
                recognized for our commitment to quality, transparency, and customer satisfaction. 
                We envision a future where finding the perfect PG, Hostel, Corporate PG, or Studio 
                Room is just a few clicks away.
              </p>
              <p>
                We aim to expand our services across all major cities in India, helping millions 
                of people find their perfect accommodation without any brokerage fees.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MissionVision;


