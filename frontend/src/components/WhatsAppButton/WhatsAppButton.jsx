import React from 'react';
import './WhatsAppButton.css';

const WhatsAppButton = () => {
  return (
    <div className="whatsapp">
      <a
        href="https://api.whatsapp.com/send?phone=919998882000"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src="/images/wha.png" alt="WhatsApp" />
      </a>
    </div>
  );
};

export default WhatsAppButton;

