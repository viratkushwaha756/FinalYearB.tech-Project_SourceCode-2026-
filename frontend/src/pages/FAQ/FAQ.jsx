import React from 'react';
import { useParams } from 'react-router-dom';
import './FAQ.css';

const FAQ = () => {
  const { type } = useParams(); // 'user' or 'partner'
  
  const userFAQs = [
    {
      question: 'How do I search for properties?',
      answer: 'You can search for properties using the search bar on the homepage. Filter by property type, location, and other criteria to find your perfect accommodation.'
    },
    {
      question: 'Is there any brokerage fee?',
      answer: 'No, Intellihost is completely free for property seekers. There are no brokerage fees or hidden charges.'
    },
    {
      question: 'How do I contact property owners?',
      answer: 'Once you find a property you like, you can create a contact request. The owner will be notified and can contact you directly.'
    },
    {
      question: 'Can I save properties for later?',
      answer: 'Yes, you can add properties to your favorites list by clicking the heart icon on any property card.'
    },
    {
      question: 'What payment methods are accepted?',
      answer: 'Currently, we support various payment methods. Please check the payment page for available options.'
    }
  ];

  const partnerFAQs = [
    {
      question: 'How do I list my property?',
      answer: 'Register as a partner, then go to "Post Property" to add your property details, images, and pricing information.'
    },
    {
      question: 'Is there any fee for listing properties?',
      answer: 'Basic listing is free. We also offer premium packages with additional features and benefits.'
    },
    {
      question: 'How do I manage my property listings?',
      answer: 'After logging in as a partner, you can access your dashboard to view, edit, or update your property listings.'
    },
    {
      question: 'How do I respond to contact requests?',
      answer: 'You will receive notifications when users show interest in your properties. You can view and manage all contact requests from your dashboard.'
    },
    {
      question: 'Can I update property information?',
      answer: 'Yes, you can update property details, prices, availability, and images anytime from your partner dashboard.'
    }
  ];

  const faqs = type === 'partner' ? partnerFAQs : userFAQs;

  return (
    <div className="faq-page">
      <div className="page-title">
        <div className="container">
          <h1>Frequently Asked Questions - {type === 'partner' ? 'Property Owner' : 'Property Seeker'}</h1>
        </div>
      </div>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-8 offset-md-2">
            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div key={index} className="faq-item">
                  <h3 className="faq-question">{faq.question}</h3>
                  <p className="faq-answer">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;


