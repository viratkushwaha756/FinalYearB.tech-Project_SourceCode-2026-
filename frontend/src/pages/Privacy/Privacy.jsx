import React from 'react';
import './Privacy.css';

const Privacy = () => {
  return (
    <div className="privacy-page">
      <div className="page-title">
        <div className="container">
          <h1>Privacy Policy</h1>
        </div>
      </div>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-10 offset-md-1">
            <div className="privacy-content">
              <h2>1. Information We Collect</h2>
              <p>
                We collect information that you provide directly to us, including name, email address, 
                phone number, and other information you choose to provide when registering or using our services.
              </p>

              <h2>2. How We Use Your Information</h2>
              <p>
                We use the information we collect to provide, maintain, and improve our services, 
                process transactions, send notifications, and communicate with you.
              </p>

              <h2>3. Information Sharing</h2>
              <p>
                We do not sell your personal information. We may share your information with property 
                owners when you create a contact request, and with service providers who assist us 
                in operating our platform.
              </p>

              <h2>4. Data Security</h2>
              <p>
                We implement appropriate security measures to protect your personal information. 
                However, no method of transmission over the internet is 100% secure.
              </p>

              <h2>5. Cookies</h2>
              <p>
                We use cookies to enhance your experience, analyze site traffic, and personalize content. 
                You can control cookies through your browser settings.
              </p>

              <h2>6. Your Rights</h2>
              <p>
                You have the right to access, update, or delete your personal information at any time 
                through your account settings or by contacting us.
              </p>

              <h2>7. Contact Us</h2>
              <p>
                If you have questions about this Privacy Policy, please contact us at info@intellihost.in 
                or call 9998882000.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;


