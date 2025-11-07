import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to fix module resolution issues.
import * as rrd from 'react-router-dom';
import Header from './components/layout/Header.tsx';
import Footer from './components/layout/Footer.tsx';
import HomePage from './components/pages/HomePage.tsx';
import CaseAnalysisPage from './components/pages/CaseAnalysisPage.tsx';
import ActsPage from './components/pages/ActsPage.tsx';
import AboutPage from './components/pages/AboutPage.tsx';
import ContactPage from './components/pages/ContactPage.tsx';
import SearchResultsPage from './components/pages/SearchResultsPage.tsx';
import ActDetailPage from './components/pages/ActDetailPage.tsx';
import SectionDetailPage from './components/pages/SectionDetailPage.tsx'; // Import the new component
import LegalUpdatesPage from './components/pages/LegalUpdatesPage.tsx';
import LegalDocumentsPage from './components/pages/LegalDocumentsPage.tsx';
import PricingPage from './components/pages/PricingPage.tsx'; // Import the new PricingPage

// Auth Imports
import { AuthProvider } from './components/auth/AuthContext.tsx';
import ProtectedRoute from './components/auth/ProtectedRoute.tsx';
import LoginPage from './components/pages/LoginPage.tsx';
import SignupPage from './components/pages/SignupPage.tsx';
import DashboardPage from './components/pages/DashboardPage.tsx';
import ProfilePage from './components/pages/ProfilePage.tsx'; // Import the new ProfilePage
import PaymentPage from './components/pages/PaymentPage.tsx'; // Import the new PaymentPage

// --- Placeholder Pages for Footer Links ---

const PrivacyPolicyPage = () => (
    <div className="py-12 container mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        <h1 className="font-heading text-4xl font-bold text-navy dark:text-white mb-4">Privacy Policy</h1>
        <div className="prose dark:prose-invert max-w-4xl mx-auto space-y-4 text-dark-gray dark:text-gray-300">
            <p>This Privacy Policy describes how Aviyana Legal ("we", "us", or "our") collects, uses, and discloses your information in connection with your use of our website (the "Service").</p>
            <h2 className="text-2xl font-bold text-gold">Information We Collect</h2>
            <p>We may collect personal information that you provide to us directly, such as your name, email address, and any other information you choose to provide when you contact us or use our services.</p>
            <h2 className="text-2xl font-bold text-gold">How We Use Your Information</h2>
            <p>We use the information we collect to operate and maintain our Service, to respond to your comments and questions, and to provide you with user support.</p>
            <p><em>This is a placeholder document. The full privacy policy is pending legal review.</em></p>
        </div>
    </div>
);

const TermsPage = () => (
    <div className="py-12 container mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        <h1 className="font-heading text-4xl font-bold text-navy dark:text-white mb-4">Terms & Conditions</h1>
        <div className="prose dark:prose-invert max-w-4xl mx-auto space-y-4 text-dark-gray dark:text-gray-300">
            <p>By accessing and using the Aviyana Legal website, you accept and agree to be bound by the terms and provision of this agreement.</p>
            <h2 className="text-2xl font-bold text-gold">Use of the Service</h2>
            <p>The content and services provided on this site are for informational purposes only. Aviyana Legal is not responsible or liable for any advice, course of treatment, diagnosis or any other information, services or products that you obtain through this site.</p>
            <p><em>This is a placeholder document. The full terms and conditions are pending legal review.</em></p>
        </div>
    </div>
);

const DisclaimerPage = () => (
    <div className="py-12 container mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        <h1 className="font-heading text-4xl font-bold text-navy dark:text-white mb-4">Disclaimer</h1>
        <div className="prose dark:prose-invert max-w-4xl mx-auto space-y-4 text-dark-gray dark:text-gray-300">
            <p>The information provided by Aviyana Legal on this website is for general informational purposes only. All information on the site is provided in good faith, however, we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the site.</p>
            <p>The legal templates and AI-generated content are not a substitute for professional legal advice. Always seek the advice of a qualified attorney with any questions you may have regarding a legal matter.</p>
            <p><em>This is a placeholder document. The full disclaimer is pending legal review.</em></p>
        </div>
    </div>
);


// A component to scroll to top on route change
const ScrollToTop = () => {
  // Fix: Use namespace import for react-router-dom.
  const { pathname } = rrd.useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    // Check for saved preference, then system preference
    const saved = localStorage.getItem('isDarkMode');
    if (saved !== null) {
      return JSON.parse(saved);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('isDarkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prevMode => !prevMode);
  };

  return (
    // Fix: Use components from the namespace import.
    <rrd.HashRouter>
      <AuthProvider>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-light-neutral dark:bg-gray-900 text-dark-gray dark:text-light-neutral font-sans">
          <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
          <main className="flex-grow">
            {/* Fix: Use components from the namespace import. */}
            <rrd.Routes>
              <rrd.Route path="/" element={<HomePage />} />
              <rrd.Route path="/acts" element={<ActsPage />} />
              <rrd.Route path="/act/:slug" element={<ActDetailPage />} />
              <rrd.Route path="/section/:id" element={<SectionDetailPage />} />
              <rrd.Route path="/case-analysis" element={<CaseAnalysisPage />} />
              <rrd.Route path="/legal-updates" element={<LegalUpdatesPage />} />
              <rrd.Route path="/legal-documents" element={<LegalDocumentsPage />} />
              <rrd.Route path="/about" element={<AboutPage />} />
              <rrd.Route path="/contact" element={<ContactPage />} />
              <rrd.Route path="/search" element={<SearchResultsPage />} />
              <rrd.Route path="/pricing" element={<PricingPage />} />
              <rrd.Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <rrd.Route path="/terms" element={<TermsPage />} />
              <rrd.Route path="/disclaimer" element={<DisclaimerPage />} />

              {/* Auth Routes */}
              <rrd.Route path="/login" element={<LoginPage />} />
              <rrd.Route path="/signup" element={<SignupPage />} />

              {/* Protected Routes */}
              <rrd.Route element={<ProtectedRoute />}>
                <rrd.Route path="/dashboard" element={<DashboardPage />} />
                <rrd.Route path="/profile" element={<ProfilePage />} />
                <rrd.Route path="/premium" element={<PaymentPage />} />
              </rrd.Route>

            </rrd.Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </rrd.HashRouter>
  );
};

export default App;