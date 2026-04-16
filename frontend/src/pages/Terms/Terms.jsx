import React from 'react';
import './Terms.css';

const Terms = () => {
  return (
    <div className="terms-page">
      <div className="page-title">
        <div className="container">
          <h1>Terms of Use</h1>
        </div>
      </div>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-10 offset-md-1">
            <div className="terms-content">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing and using Intellihost, you accept and agree to be bound by the terms and 
                provision of this agreement.
              </p>

              <h2>2. Use License</h2>
              <p>
                Permission is granted to temporarily use Intellihost for personal, non-commercial 
                transitory viewing only. This is the grant of a license, not a transfer of title.
              </p>

              <h2>3. User Accounts</h2>
              <p>
                You are responsible for maintaining the confidentiality of your account and password. 
                You agree to accept responsibility for all activities that occur under your account.
              </p>

              <h2>4. Property Listings</h2>
              <p>
                Property owners are responsible for the accuracy of their listings. Intellihost does 
                not verify all property information and is not responsible for any misrepresentations.
              </p>

              <h2>5. No Brokerage</h2>
              <p>
                Intellihost acts as a platform connecting property seekers with property owners. 
                We do not charge brokerage fees. Any transactions are between users and property owners.
              </p>

              <h2>6. Limitation of Liability</h2>
              <p>
                Intellihost shall not be liable for any indirect, incidental, special, consequential, 
                or punitive damages resulting from your use of the platform.
              </p>

              <h2>7. Changes to Terms</h2>
              <p>
                Intellihost reserves the right to modify these terms at any time. Your continued use 
                of the platform constitutes acceptance of any changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;


