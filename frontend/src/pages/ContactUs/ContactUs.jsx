import React, { useState } from 'react';
import api from '../../utils/api';
import './ContactUs.css';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const contactTabs = [
    { id: 'general', label: 'General Enquiry' },
    { id: 'support', label: 'Customer Support' },
    { id: 'partner', label: 'Partner Query' },
    { id: 'feedback', label: 'Feedback' }
  ];

  const contactInfo = [
    {
      title: 'Phone Support',
      details: ['+91 9998882000', '+91 9998882001'],
      timing: 'Mon-Sat: 9AM - 8PM',
      action: 'tel:+919998882000'
    },
    {
      title: 'Email Us',
      details: ['info@intellihost.in', 'support@intellihost.in'],
      timing: '24/7 Email Support',
      action: 'mailto:info@intellihost.in'
    },
    {
      title: 'Visit Office',
      details: ['B-21, Newyork Tower', 'Thaltej Cross Road, SG Highway', 'Ahmedabad - 380059'],
      timing: 'Mon-Fri: 10AM - 6PM',
      action: 'https://maps.google.com'
    },
    {
      title: 'Live Chat',
      details: ['Chat with our team', 'Instant responses'],
      timing: 'Mon-Sat: 9AM - 9PM',
      action: '#live-chat'
    }
  ];

  const faqs = [
    {
      question: 'How quickly will I get a response?',
      answer: 'We typically respond within 2 hours during business hours and within 24 hours maximum.'
    },
    {
      question: 'Do you provide support for property owners?',
      answer: 'Yes! We have dedicated partner support for property listing, management, and payment queries.'
    },
    {
      question: 'What information should I include in my enquiry?',
      answer: 'Please include your contact details, property reference (if any), and specific details about your query.'
    },
    {
      question: 'Can I visit your office without appointment?',
      answer: 'Yes, but we recommend scheduling a meeting for better assistance.'
    }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    
    const enquiryData = {
      ...formData,
      enquiryType: activeTab
    };
    
    try {
      await api.post('/contact', enquiryData);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      alert('Error sending message: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getEnquiryPlaceholders = (type) => {
    switch (type) {
      case 'general':
        return {
          subject: 'e.g., Looking for PG accommodation in Vastrapur',
          message: 'Please provide details about your accommodation needs, preferred location, budget, and timeline.'
        };
      case 'support':
        return {
          subject: 'e.g., Issue with booking confirmation',
          message: 'Please describe the issue you\'re facing with as much detail as possible.'
        };
      case 'partner':
        return {
          subject: 'e.g., Interested in listing my property',
          message: 'Please provide property details, location, and your contact information.'
        };
      case 'feedback':
        return {
          subject: 'e.g., Feedback about your service',
          message: 'We\'d love to hear about your experience with Intellihost!'
        };
      default:
        return {
          subject: 'Enter your enquiry subject',
          message: 'Type your message here...'
        };
    }
  };

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <div className="contact-hero">
        <div className="container">
          <h1>Get in Touch</h1>
          <p className="hero-subtitle">We're here to help you find your perfect accommodation</p>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Support Available</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">2h</div>
              <div className="stat-label">Avg. Response Time</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">98%</div>
              <div className="stat-label">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Enquiry Tabs */}
        <div className="enquiry-tabs">
          <div className="tabs-header">
            <h2>What can we help you with?</h2>
            <p>Select the type of enquiry for faster assistance</p>
          </div>
          <div className="tabs-container">
            {contactTabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="tab-label">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content: Form + Info */}
        <div className="contact-grid">
          {/* Contact Form */}
          <div className="contact-form-section">
            <div className="section-header">
              <h3>Send Your Message</h3>
              <p>Fill out the form below and we'll get back to you shortly</p>
            </div>

            {success && (
              <div className="success-message">
                <div className="success-icon">✓</div>
                <div className="success-content">
                  <h4>Message Sent Successfully!</h4>
                  <p>We'll get back to you within 2 hours. Thank you for contacting Intellihost!</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Your Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter 10-digit mobile number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Enquiry Subject *</label>
                  <input
                    type="text"
                    name="subject"
                    className="form-control"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={getEnquiryPlaceholders(activeTab).subject}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Your Message *</label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={getEnquiryPlaceholders(activeTab).message}
                  required
                />
                <div className="char-count">{formData.message.length} characters</div>
              </div>

              <div className="form-footer">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
                <div className="privacy-note">
                  <span>✓</span>
                  <span>Your information is secure and will not be shared</span>
                </div>
              </div>
            </form>
          </div>

          {/* Contact Information */}
          <div className="contact-info-section">
            <div className="section-header">
              <h3>Contact Information</h3>
              <p>Multiple ways to reach our team</p>
            </div>

            <div className="info-grid">
              {contactInfo.map((info, index) => (
                <div key={index} className="info-card">
                  <div className="info-content">
                    <h4>{info.title}</h4>
                    <div className="info-details">
                      {info.details.map((detail, idx) => (
                        <p key={idx}>{detail}</p>
                      ))}
                    </div>
                    <div className="info-timing">{info.timing}</div>
                    <a 
                      href={info.action} 
                      className="info-action"
                      target={info.action.startsWith('http') ? '_blank' : '_self'}
                      rel="noopener noreferrer"
                    >
                      Connect Now →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="faq-section">
          <div className="section-header centered">
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to common enquiries</p>
          </div>
          <div className="faq-grid">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <div className="faq-question">
                  <span className="faq-number">{String(index + 1).padStart(2, '0')}</span>
                  <h4>{faq.question}</h4>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Map Section */}
        <div className="map-section">
          <div className="section-header centered">
            <h2>Our Location</h2>
            <p>Visit our office for personal assistance</p>
          </div>
          <div className="map-container">
            <div className="map-placeholder">
              <div className="map-overlay">
                <div className="map-info">
                  <h4>Intellihost Office</h4>
                  <p>B-21, Newyork Tower</p>
                  <p>Thaltej Cross Road, SG Highway</p>
                  <p>Ahmedabad - 380059</p>
                  <a 
                    href="https://maps.google.com" 
                    className="btn btn-outline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Directions →
                  </a>
                </div>
              </div>
              <div className="map-image">
                <img 
                  src="https://maps.googleapis.com/maps/api/staticmap?center=Ahmedabad,Gujarat&zoom=13&size=600x300&scale=2&markers=color:red%7CAhmedabad,Gujarat&key=YOUR_API_KEY" 
                  alt="Intellihost Location"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const fallback = e.target.parentElement?.querySelector('.map-fallback');
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="map-fallback">
                  <div className="fallback-content">
                    <span className="fallback-icon">📍</span>
                    <div>
                      <h4>Intellihost Office</h4>
                      <p>B-21, Newyork Tower, Ahmedabad</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className="social-section">
          <div className="section-header centered">
            <h3>Follow Us</h3>
            <p>Stay updated with latest properties and offers</p>
          </div>
          <div className="social-links">
            <a href="https://facebook.com" className="social-link" target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            <a href="https://instagram.com" className="social-link" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href="https://twitter.com" className="social-link" target="_blank" rel="noopener noreferrer">
              Twitter
            </a>
            <a href="https://linkedin.com" className="social-link" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="https://wa.me/919998882000" className="social-link" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;