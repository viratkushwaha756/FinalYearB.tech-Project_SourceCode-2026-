import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import WhatsAppButton from './components/WhatsAppButton/WhatsAppButton';
import Chatbot from './components/Chatbot/Chatbot'; // Added
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Loading from './components/Loading/Loading';
import './App.css';

// Lazy load pages
const Home = lazy(() => import('./pages/Home/Home'));
const AboutUs = lazy(() => import('./pages/AboutUs/AboutUs'));
const Properties = lazy(() => import('./pages/Properties/Properties'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail/PropertyDetail'));
const Booking = lazy(() => import('./pages/Booking/Booking'));
const ShortStayBooking = lazy(() => import('./pages/ShortStayBooking/ShortStayBooking'));
const ContactUs = lazy(() => import('./pages/ContactUs/ContactUs'));
const FAQ = lazy(() => import('./pages/FAQ/FAQ'));
const HowItWorks = lazy(() => import('./pages/HowItWorks/HowItWorks'));
const MissionVision = lazy(() => import('./pages/MissionVision/MissionVision'));
const OurServices = lazy(() => import('./pages/OurServices/OurServices'));
const Packages = lazy(() => import('./pages/Packages/Packages'));
const Privacy = lazy(() => import('./pages/Privacy/Privacy'));
const Terms = lazy(() => import('./pages/Terms/Terms'));
const Blog = lazy(() => import('./pages/Blog/Blog'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

// Auth pages
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const PartnerLogin = lazy(() => import('./pages/Auth/PartnerLogin'));
const PartnerRegister = lazy(() => import('./pages/Auth/PartnerRegister'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword'));

// User pages
const UserProfile = lazy(() => import('./pages/User/UserProfile'));
const Bookings = lazy(() => import('./pages/User/Bookings'));
const ContactRequests = lazy(() => import('./pages/User/ContactRequests'));
const FavoriteProperties = lazy(() => import('./pages/User/FavoriteProperties'));

// Partner pages
const PartnerProfile = lazy(() => import('./pages/Partner/PartnerProfile'));
const PartnerProperties = lazy(() => import('./pages/Partner/PartnerProperties'));
const PostProperty = lazy(() => import('./pages/Partner/PostProperty'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const AdminHome = lazy(() => import('./pages/Admin/AdminHome'));
const AdminProperties = lazy(() => import('./pages/Admin/AdminProperties'));
const AdminSettings = lazy(() => import('./pages/Admin/AdminSettings'));
const AdminContacts = lazy(() => import('./pages/Admin/AdminContacts'));
const AdminRequirements = lazy(() => import('./pages/Admin/AdminRequirements'));
const AdminBookings = lazy(() => import('./pages/Admin/AdminBookings'));
const AdminShortStay = lazy(() => import('./pages/Admin/AdminShortStay'));
const AdminShortStayManagement = lazy(() => import('./pages/Admin/AdminShortStayManagement'));
const AdminUsers = lazy(() => import('./pages/Admin/AdminUsers'));
const AdminLogin = lazy(() => import('./pages/Admin/AdminLogin'));

// Other pages
const PostRequirement = lazy(() => import('./pages/PostRequirement/PostRequirement'));
const PackagePurchase = lazy(() => import('./pages/Payment/PackagePurchase'));
const VerifyPayment = lazy(() => import('./pages/VerifyPayment/VerifyPayment'));

// Conditional Chatbot Component
function ConditionalChatbot() {
  const location = useLocation();

  // Hide chatbot on auth, booking, payment and admin pages
  const hideChatbotPaths = [
    '/login',
    '/register',
    '/partner-login',
    '/partner-register',
    '/forgot-password',
    '/reset-password',
    '/booking',
    '/purchase-package',
    '/admin',
    '/admin-login',
    '/admin/login',
    '/verify-payment'
  ];

  const shouldShowChatbot = !hideChatbotPaths.some(path =>
    location.pathname.startsWith(path)
  );

  return shouldShowChatbot ? <Chatbot /> : null;
}

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <AuthProvider>
          <ToastProvider>
            <div className="app">
              <Header />
              <main className="main-content">
                <Suspense fallback={<Loading />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/about-us" element={<AboutUs />} />
                    <Route path="/properties" element={<Properties />} />
                    <Route path="/property/:id" element={<PropertyDetail />} />
                    <Route path="/contact-us" element={<ContactUs />} />
                    <Route path="/short-stay/:id" element={<ShortStayBooking />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/how-it-works" element={<HowItWorks />} />
                    <Route path="/mission-vision" element={<MissionVision />} />
                    <Route path="/our-services" element={<OurServices />} />
                    <Route path="/packages" element={<Packages />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/post-requirement" element={<PostRequirement />} />
                    <Route path="/verify-payment/:token/:ref" element={<VerifyPayment />} />

                    {/* Auth Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/partner-login" element={<PartnerLogin />} />
                    <Route path="/partner-register" element={<PartnerRegister />} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    {/* Protected User Routes */}
                    <Route
                      path="/user/profile"
                      element={
                        <ProtectedRoute>
                          <UserProfile />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/user/bookings"
                      element={
                        <ProtectedRoute>
                          <Bookings />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/user/contact-requests"
                      element={
                        <ProtectedRoute>
                          <ContactRequests />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/user/favorite"
                      element={
                        <ProtectedRoute>
                          <FavoriteProperties />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/booking/:propertyId"
                      element={<Booking />}
                    />

                    {/* Protected Partner Routes */}
                    <Route
                      path="/partner/profile"
                      element={
                        <ProtectedRoute allowedRoles={['partner', 'admin']}>
                          <PartnerProfile />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/partner/properties"
                      element={
                        <ProtectedRoute allowedRoles={['partner', 'admin']}>
                          <PartnerProperties />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/partner/post-property"
                      element={
                        <ProtectedRoute allowedRoles={['partner', 'admin']}>
                          <PostProperty />
                        </ProtectedRoute>
                      }
                    />

                    {/* Protected Admin Routes */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<AdminHome />} />
                      <Route path="properties" element={<AdminProperties />} />
                      <Route path="settings" element={<AdminSettings />} />
                      <Route path="contacts" element={<AdminContacts />} />
                      <Route path="requirements" element={<AdminRequirements />} />
                      <Route path="bookings" element={<AdminBookings />} />
                      <Route path="short-stay" element={<AdminShortStay />} />
                      <Route path="short-stay-management" element={<AdminShortStayManagement />} />
                      <Route path="users" element={<AdminUsers />} />
                    </Route>

                    {/* Payment Routes */}
                    <Route
                      path="/purchase-package/:packageId"
                      element={
                        <ProtectedRoute allowedRoles={['partner']}>
                          <PackagePurchase />
                        </ProtectedRoute>
                      }
                    />

                    {/* Redirects */}
                    <Route path="/home" element={<Navigate to="/" replace />} />
                    <Route path="/index" element={<Navigate to="/" replace />} />

                    {/* 404 Route */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </main>
              <Footer />
              <WhatsAppButton />
              <ConditionalChatbot /> {/* Use conditional component */}
              <ScrollToTop />
            </div>
          </ToastProvider>
        </AuthProvider>
      </ErrorBoundary>
    </Router>
  );
}

export default App;