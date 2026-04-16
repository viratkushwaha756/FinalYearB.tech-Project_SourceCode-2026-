import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const navigate = useNavigate();

  const localities = [
    'PG in Ahmedabad',
    'PG in Ahmedabad Satellite',
    'PG near Law garden Ahmedabad',
    'PG in Paldi Ahmedabad',
    'PG in Memnagar Ahmedabad',
    'PG near Ashram road Ahmedabad',
    'PG near Vijay cross road Ahmedabad',
    'PG in Naranpura Ahmedabad',
    'PG in Ahmedabad Navrangpura',
    'PG in SG highway Ahmedabad',
    'PG near Science city Ahmedabad',
    'PG in Sola Ahmedabad',
    'PG in Bodakdev Ahmedabad',
    'PG in Shivranjani Ahmedabad',
    'PG in Usmanpura Ahmedabad',
    'PG in Prahlad nagar Ahmedabad',
    'PG in Bopal Ahmedabad',
    'PG in Makarba Ahmedabad',
    'PG in CG road Ahmedabad',
    'PG near Prahladnagar Ahmedabad',
    'PG near Shyamal cross road Ahmedabad',
    'PG in Nehru nagar Ahmedabad',
    'PG in Vastrapur Ahmedabad',
    'PG in Thaltej Ahmedabad',
    'PG near Ellis bridge Ahmedabad',
    'PG in Ambawadi Ahmedabad',
    'PG in Gurukul Ahmedabad',
    'PG in Motera Ahmedabad',
    'PG near Drive in road Ahmedabad'
  ];

  const handleLocalityClick = (locality) => {
    const location = locality.replace('PG in ', '').replace('PG near ', '').replace(' Ahmedabad', '');
    navigate(`/properties?location=${encodeURIComponent(location)}`);
  };

  return (
    <footer className="footer py-0">
      <div className="container footer-main-content py-4">
        {/* Search by Localities Section */}
        <div className="row mb-4">
          <div className="col-12">
            <strong className="m-title">SEARCH BY LOCALITIES</strong>
            <div className="localities-grid">
              {localities.map((locality, index) => (
                <Link
                  key={index}
                  to={`/properties?location=${encodeURIComponent(locality.replace('PG in ', '').replace('PG near ', '').replace(' Ahmedabad', ''))}`}
                  className="locality-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLocalityClick(locality);
                  }}
                >
                  <span className="locality-arrow">&gt;&gt;</span> {locality}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-divider"></div>

        <div className="row mt-4">
          <div className="col-xl-3 col-md-6 col-sm-6 col-12 mb-4">
            <p className="footer-description">
              Product By Kaizen Technology. Intellihost is an organization to act as a bridge between 
              Paying Guests, Hostels, Studio Apartment, Corporate PG owners and accommodation seekers 
              and therefore our focus is on becoming a One Stop Shop for All Accommodation Needs.
            </p>
          </div>
          <div className="col-xl-3 col-md-6 col-sm-6 col-12 mb-3">
            <strong className="m-title">ADDRESS</strong>
            <Link to="https://maps.google.com" target="_blank" className="view-map-link">VIEW MAP</Link>
            <p className="footer-text">
              <i className="fa fa-map-marker-alt"></i>
              B-21, Newyork Tower, Thaltej Cross Road, SG Highway, Ahmedabad
            </p>
            <strong className="m-title mt-4 mb-2">CONTACT US</strong>
            <p className="mb-0">
              <a href="tel:9998882000" className="footer-text">
                <i className="fas fa-phone-alt"></i> 9998882000
              </a>
            </p>
            <p className="mb-0">
              <a href="mailto:support@intellihost.in" className="footer-text">
                <i className="fas fa-envelope"></i> support@intellihost.in
              </a>
            </p>
          </div>
          <div className="col-xl-3 col-md-6 col-sm-6 col-12 mb-3">
            <strong className="m-title">CORPORATE</strong>
            <ul className="footer-blocklisting">
              <li>
                <Link to="/" title="Home"><span className="link-arrow">&gt;&gt;</span> Home</Link>
              </li>
              <li>
                <Link to="/about-us" title="About Us"><span className="link-arrow">&gt;&gt;</span> About Us</Link>
              </li>
              <li>
                <Link to="/our-services" title="Our Services"><span className="link-arrow">&gt;&gt;</span> Our Services</Link>
              </li>
              <li>
                <Link to="/our-mission-vission" title="Our Mission & Vision"><span className="link-arrow">&gt;&gt;</span> Our Mission & Vision</Link>
              </li>
              <li>
                <Link to="/blog" title="Blogs"><span className="link-arrow">&gt;&gt;</span> Blogs</Link>
              </li>
              <li>
                <Link to="/terms-of-use" title="Greenroom Terms of Use"><span className="link-arrow">&gt;&gt;</span> Greenroom Terms of Use</Link>
              </li>
              <li>
                <Link to="/privacy-policy" title="Privacy Policy"><span className="link-arrow">&gt;&gt;</span> Privacy Policy</Link>
              </li>
            </ul>
          </div>
          <div className="col-xl-3 col-md-6 col-sm-6 col-12 mb-3">
            <strong className="m-title">HELPFUL LINKS</strong>
            <ul className="footer-blocklisting">
              <li>
                <Link to="/faqs/user" title="FAQ's PG Seeker"><span className="link-arrow">&gt;&gt;</span> FAQ's PG Seeker</Link>
              </li>
              <li>
                <Link to="/faqs/partner" title="FAQ's PG Owner"><span className="link-arrow">&gt;&gt;</span> FAQ's PG Owner</Link>
              </li>
              <li>
                <Link to="/how-it-works" title="How It Works?"><span className="link-arrow">&gt;&gt;</span> How It Works?</Link>
              </li>
              <li>
                <Link to="/contact-us" title="Contact Us"><span className="link-arrow">&gt;&gt;</span> Contact Us</Link>
              </li>
              <li>
                <Link to="/login" title="Login"><span className="link-arrow">&gt;&gt;</span> Login</Link>
              </li>
              <li>
                <Link to="/register" title="Sign Up"><span className="link-arrow">&gt;&gt;</span> Sign Up</Link>
              </li>
              <li>
                <Link to="/partner/login" title="Partner Login" className="partner-login-link"><span className="link-arrow">&gt;&gt;</span> Partner Login</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="ftr">
        <div className="container">
          <div className="row">
            <div className="col-lg-9 col-md-9 col-sm-9 col-12">
              <p>Copyright &copy; {new Date().getFullYear()} Intellihost</p>
            </div>
            <div className="col-lg-3 col-md-3 col-sm-3 col-12">
              <ul className="socialIcons">
                <li>
                  <a href="https://www.facebook.com/profile.php?id=61570889038298" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-facebook-square"></i>
                  </a>
                </li>
                <li>
                  <a href="https://twitter.com/Greenrooms15" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-twitter-square"></i>
                  </a>
                </li>
                <li>
                  <a href="https://www.youtube.com/channel/UCBIszjY9PlMl7_TogSeDGyw" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-youtube"></i>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/greenrooms.in/" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-instagram"></i>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

