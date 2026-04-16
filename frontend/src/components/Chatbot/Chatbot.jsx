import React, { useState, useRef, useEffect } from 'react';
import api from '../../utils/api';
import './Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'Hey there! 👋 I\'m your Intellihost assistant. I\'m here to help you find the perfect accommodation. What can I do for you today?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationContext, setConversationContext] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Advanced knowledge base with casual, conversational responses
  const getResponse = (userMessage, context = []) => {
    const lowerMessage = userMessage.toLowerCase().trim();
    const words = lowerMessage.split(/\s+/);
    
    // Extract context from previous messages
    const recentTopics = context.slice(-3).map(m => m.toLowerCase());

    // Greetings with variety
    if (lowerMessage.match(/\b(hi|hello|hey|hii|hlo|hy|good morning|good afternoon|good evening|gm|ga|ge|namaste|namaskar)\b/)) {
      const greetings = [
        'Hey! Great to see you here! 😊 How can I help you find your perfect accommodation?',
        'Hello! Welcome to Intellihost! What kind of place are you looking for?',
        'Hi there! 👋 I\'m excited to help you. Are you searching for a PG, hostel, or studio apartment?',
        'Hey! Nice to meet you! Tell me, what brings you to Intellihost today?',
        'Hello! 👋 I\'m here to make your accommodation search super easy. What do you need?'
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    // Casual thanks/acknowledgment
    if (lowerMessage.match(/\b(thanks|thank you|thnx|ty|appreciate|great|cool|awesome|nice|ok|okay|okayy)\b/)) {
      return 'You\'re welcome! 😊 Is there anything else you\'d like to know about finding accommodation?';
    }

    // Properties search - more natural responses
    if (lowerMessage.match(/\b(property|properties|pg|hostel|accommodation|room|stay|listing|place|flat|apartment|studio)\b/)) {
      if (lowerMessage.match(/\b(search|find|looking|need|want|show|list|available)\b/)) {
        return 'Sure! We have tons of great options! 🏠 You can browse all properties on our Properties page. You can filter by location, price, property type (PG, Hostel, Corporate PG, Studio), and whether it\'s for Male, Female, or Both. What area are you interested in?';
      }
      if (lowerMessage.match(/\b(what|types|kind|kinds|different)\b/)) {
        return 'We offer several types of accommodations: PG (Paying Guest) - perfect for students and working professionals, Hostels - great for groups, Corporate PG - designed for working professionals, and Studio Apartments - for those who want more privacy. Which one sounds good to you?';
      }
      return 'Our properties are all verified and listed directly by owners, so you get authentic information! You can contact owners directly - no middlemen, no hassle. Want to know more about any specific type?';
    }

    // Booking process - conversational
    if (lowerMessage.match(/\b(book|booking|reserve|rent|how to|process|steps|procedure|how do|how can)\b/)) {
      if (lowerMessage.match(/\b(book|reserve|rent)\b/)) {
        return 'Booking is super easy with our new booking system! 🎉 Here\'s how it works:\n\n1. Browse properties and click on one you like\n2. Click "Book Now" button on the property page\n3. Fill in your booking details (check-in, check-out, guests, contact info)\n4. After submitting, you\'ll get a QR code\n5. Scan the QR code to confirm your booking\n6. Once confirmed, you\'ll receive a PDF receipt with all booking details!\n\nIt\'s that simple! Want to try booking a property now?';
      }
      if (lowerMessage.match(/\b(qr|qr code|scan|scanner|verify|confirmation)\b/)) {
        return 'Yes! We use QR codes for secure booking confirmation! 📱 After you fill in all your booking details, we generate a unique QR code for your booking. When you scan it, your booking gets confirmed automatically. Once confirmed, you can download your booking receipt as a PDF with all the details. It\'s fast, secure, and paperless!';
      }
      return 'The booking process is simple: Browse → Select Property → Click "Book Now" → Fill Details → Get QR Code → Scan to Confirm → Download Receipt! All bookings are managed through our system, and you\'ll get a PDF receipt once confirmed. Want to know more about any step?';
    }

    // Pricing - natural responses
    if (lowerMessage.match(/\b(price|cost|pricing|rent|fee|how much|budget|cheap|expensive|affordable|costly|rupees|rs|₹)\b/)) {
      if (lowerMessage.match(/\b(cheap|affordable|budget|low|minimum)\b/)) {
        return 'Great question! Prices start from around ₹5,000 per month, but it really depends on the location, amenities, and room type. You can use our price filter on the Properties page to find places within your budget. What\'s your budget range?';
      }
      if (lowerMessage.match(/\b(expensive|costly|high|maximum)\b/)) {
        return 'Prices vary based on location and amenities. Premium properties in prime areas can go higher, but we have options for every budget! You can filter by price range to find what works for you. What area are you looking at?';
      }
      return 'Property prices vary based on location, amenities, room type, and sharing options. Generally, prices start from ₹5,000 and can go up based on features. All prices are in Indian Rupees and set by property owners. You can filter properties by your budget on our Properties page!';
    }

    // Locations - conversational
    if (lowerMessage.match(/\b(location|where|address|city|area|ahmedabad|gandhinagar|surat|gujarat|near|close)\b/)) {
      if (lowerMessage.match(/\b(ahmedabad|amd|amdavad)\b/)) {
        return 'Ahmedabad is awesome! 🏙️ We have properties in tons of areas like Vastrapur, Bopal, Prahladnagar, Satellite, Navrangpura, CG Road, and many more! You can search by specific localities on our Properties page. Which area are you interested in?';
      }
      if (lowerMessage.match(/\b(gandhinagar|gandhi nagar)\b/)) {
        return 'Gandhinagar has some great options! We have properties in various sectors and areas. You can search for specific locations like Sector-26, Infocity, and more. Want to see what\'s available?';
      }
      if (lowerMessage.match(/\b(near|close|distance|far)\b/)) {
        return 'You can search for properties near specific landmarks or areas! Just type the location name in our search bar, and we\'ll show you all nearby options. What area or landmark are you looking near?';
      }
      return 'We currently serve Ahmedabad, Gandhinagar, Surat, and surrounding areas in Gujarat. Each property listing shows the complete address, so you know exactly where it is. You can also search by specific localities - we have options in areas like Vastrapur, Bopal, Prahladnagar, and many more!';
    }

    // Services - natural explanation
    if (lowerMessage.match(/\b(service|what do you|what does|offer|provide|help|what can|features|benefits)\b/)) {
      return 'We\'re basically your one-stop shop for finding accommodation! 🎯 We connect you directly with property owners - no brokers, no hidden fees. You get verified listings, can save favorites, contact owners directly, and everything is super transparent. Plus, we have options for students, working professionals, and anyone looking for a place to stay. What would you like to know more about?';
    }

    // Account related - friendly
    if (lowerMessage.match(/\b(account|login|sign up|register|profile|user|partner|create|signup|signin)\b/)) {
      if (lowerMessage.match(/\b(create|register|sign up|signup|new)\b/)) {
        return 'Creating an account is super quick and free! 🚀 Just click "Sign Up" in the header or footer. You\'ll need your email and phone number. Once you\'re registered, you can save favorite properties, contact owners, submit enquiries, and track everything. Takes less than 2 minutes!';
      }
      if (lowerMessage.match(/\b(partner|owner|list|post)\b/)) {
        return 'Are you a property owner? That\'s awesome! You can create a Partner account to list your PG, Hostel, or Studio Apartment. Just click "Partner Login" and register. You\'ll be able to manage your listings, respond to enquiries, and reach thousands of potential tenants!';
      }
      return 'Having an account lets you save your favorite properties, contact owners directly, submit enquiries, and keep track of everything. It\'s completely free! You can sign up with just your email and phone number.';
    }

    // Contact info - helpful
    if (lowerMessage.match(/\b(contact|phone|email|address|reach|call|message|support|help|number|email id)\b/)) {
      return 'You can reach us anytime! 📞 Call us at 9998882000 or email support@intellihost.in. Our office is at B-21, Newyork Tower, Thaltej Cross Road, SG Highway, Ahmedabad. You can also use the Contact Us page on our website to send us a message. We\'re here to help! 😊';
    }

    // Questions about how it works
    if (lowerMessage.match(/\b(how|what|when|why|explain|tell me|describe|information|details)\b/)) {
      if (lowerMessage.match(/\b(work|works|process|system|platform)\b/)) {
        return 'It\'s pretty straightforward! 😊 You browse properties, filter by what you need (location, price, type), find something you like, and contact the owner directly. No middlemen, no brokers - just you and the property owner. Simple and transparent! Want to know more about any specific step?';
      }
    }

    // Casual conversation
    if (lowerMessage.match(/\b(how are you|how r u|how\'s it going|what\'s up|wassup|sup)\b/)) {
      return 'I\'m doing great, thanks for asking! 😊 I\'m here and ready to help you find the perfect place to stay. What can I help you with today?';
    }

    // Goodbye
    if (lowerMessage.match(/\b(bye|goodbye|see you|tata|cya|good night|gn|good day|gd)\b/)) {
      return 'Goodbye! 👋 Feel free to come back anytime if you need help finding accommodation. Have a great day!';
    }

    // Default - more engaging
    const defaultResponses = [
      'Hmm, that\'s interesting! 🤔 I\'m here to help you with accommodation-related questions. You can ask me about properties, how to book, pricing, locations, or anything else about Intellihost. What would you like to know?',
      'I\'m not entirely sure about that, but I\'m great at helping you find accommodation! 🏠 You can ask me about properties, booking process, prices, locations, or our services. What do you need help with?',
      'That\'s a good question! While I specialize in helping you find accommodation, I can definitely help with questions about properties, bookings, pricing, and locations. What would you like to know?',
      'I\'m here to help you find the perfect place to stay! 😊 You can ask me about searching for properties, how booking works, pricing, available locations, or anything else about Intellihost. What can I help you with?'
    ];
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const sendToApi = async (currentInput, history) => {
    try {
      const res = await api.post('/chat', {
        message: currentInput,
        history: history.map((m) => ({ role: m.type === 'user' ? 'user' : 'assistant', content: m.text }))
      });
      if (res.data?.success && res.data?.reply) return res.data.reply;
    } catch (err) {
      if (err.response?.status !== 503) console.warn('Chat API error:', err.message);
    }
    return null;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      type: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setConversationContext(prev => [...prev, inputValue.toLowerCase()]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    const history = messages.slice(-12);
    const apiReply = await sendToApi(currentInput, history);
    const botText = apiReply || getResponse(currentInput, conversationContext);
    const botResponse = {
      type: 'bot',
      text: botText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, botResponse]);
    setIsTyping(false);
  };

  const handleQuickAction = async (action) => {
    const quickMessages = {
      'Find Properties': 'How do I search for properties?',
      'Book Now': 'How does the booking process work?',
      'Pricing': 'What are the property prices?',
      'Contact': 'How can I contact you?',
      'QR Code': 'How does QR code booking work?'
    };

    const message = quickMessages[action];
    setInputValue('');
    
    const userMessage = {
      type: 'user',
      text: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setConversationContext(prev => [...prev, message.toLowerCase()]);
    setIsTyping(true);

    const history = messages.slice(-12);
    const apiReply = await sendToApi(message, history);
    const botText = apiReply || getResponse(message, conversationContext);
    const botResponse = {
      type: 'bot',
      text: botText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, botResponse]);
    setIsTyping(false);
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div 
        className={`chatbot-toggle ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with us"
      >
        <i className="fas fa-comments"></i>
        {!isOpen && <span className="chatbot-pulse"></span>}
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-content">
              <div className="chatbot-avatar">
                <i className="fas fa-robot"></i>
              </div>
              <div className="chatbot-header-text">
                <h3>Intellihost Assistant</h3>
                <p>Online • Usually replies instantly</p>
              </div>
            </div>
            <button 
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              title="Close chat"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.type === 'bot' && (
                    <div className="message-avatar">
                      <i className="fas fa-robot"></i>
                    </div>
                  )}
                  <div className="message-bubble">
                    <p>{message.text}</p>
                    <span className="message-time">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {message.type === 'user' && (
                    <div className="message-avatar user">
                      <i className="fas fa-user"></i>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="message bot">
                <div className="message-content">
                  <div className="message-avatar">
                    <i className="fas fa-robot"></i>
                  </div>
                  <div className="message-bubble typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length === 1 && (
            <div className="chatbot-quick-actions">
              <button onClick={() => handleQuickAction('Find Properties')}>
                <i className="fas fa-search"></i> Find Properties
              </button>
              <button onClick={() => handleQuickAction('Book Now')}>
                <i className="fas fa-calendar-check"></i> Book Now
              </button>
              <button onClick={() => handleQuickAction('QR Code')}>
                <i className="fas fa-qrcode"></i> QR Booking
              </button>
              <button onClick={() => handleQuickAction('Pricing')}>
                <i className="fas fa-rupee-sign"></i> Pricing
              </button>
              <button onClick={() => handleQuickAction('Contact')}>
                <i className="fas fa-phone"></i> Contact
              </button>
            </div>
          )}

          <form className="chatbot-input-form" onSubmit={handleSendMessage}>
            <input
              ref={inputRef}
              type="text"
              className="chatbot-input"
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="chatbot-send" disabled={!inputValue.trim()}>
              <i className="fas fa-paper-plane"></i>
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
