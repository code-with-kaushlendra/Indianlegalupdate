import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to fix module resolution issues.
import * as rrd from 'react-router-dom';
import { SunIcon, MoonIcon, HamburgerIcon, XMarkIcon, SparklesIcon } from '../icons/Icons.tsx';
import { useAuth } from '../auth/AuthContext.tsx';
import { supabase } from '../../services/supabaseClient.ts';

interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleDarkMode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = rrd.useNavigate();
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const checkPremiumStatus = async () => {
        if (user) {
            const { data } = await supabase
                .from('profiles')
                .select('is_premium')
                .eq('id', user.id)
                .maybeSingle(); // Use maybeSingle() to handle cases where profile might not exist yet
            setIsPremium(data?.is_premium || false);
        } else {
            setIsPremium(false);
        }
    };
    checkPremiumStatus();
  }, [user]);


  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsMenuOpen(false); // Close mobile menu on logout
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
    `px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
      isActive
        ? 'text-gold'
        : 'text-dark-gray dark:text-light-neutral hover:text-gold dark:hover:text-gold'
    }`;
    
  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }): string =>
    `block px-3 py-2 rounded-md text-lg font-medium ${
      isActive
        ? 'bg-gold text-navy dark:bg-gold dark:text-navy'
        : 'text-dark-gray dark:text-light-neutral hover:bg-gray-200 dark:hover:bg-gray-700'
    }`;

  // Effect to prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    // Cleanup function
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="bg-light-neutral dark:bg-navy shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              {/* Fix: Use NavLink from the namespace import. */}
              <rrd.NavLink to="/" onClick={() => isMenuOpen && setIsMenuOpen(false)} className="flex-shrink-0 flex items-center gap-2 text-navy dark:text-light-neutral">
                <img src="https://i.postimg.cc/C1wJWDR3/Professional-logo-for-Indian-Legal-Acts.png" alt="Aviyana Legal Logo" className="h-14 w-auto" />
                <span className="font-heading font-bold text-xl hidden sm:inline">Aviyana Legal</span>
              </rrd.NavLink>
            </div>
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center">
              <div className="ml-10 flex items-baseline space-x-1 lg:space-x-4">
                <rrd.NavLink to="/" className={navLinkClass}>Home</rrd.NavLink>
                <rrd.NavLink to="/acts" className={navLinkClass}>Acts</rrd.NavLink>
                <rrd.NavLink to="/case-analysis" className={navLinkClass}>Case Analysis</rrd.NavLink>
                <rrd.NavLink to="/pricing" className={navLinkClass}>Pricing</rrd.NavLink>
                <rrd.NavLink to="/legal-updates" className={navLinkClass}>Legal Updates</rrd.NavLink>
                <rrd.NavLink to="/legal-documents" className={navLinkClass}>Documents</rrd.NavLink>
                {user && <rrd.NavLink to="/dashboard" className={navLinkClass}>Dashboard</rrd.NavLink>}
                <rrd.NavLink to="/about" className={navLinkClass}>About</rrd.NavLink>
                <rrd.NavLink to="/contact" className={navLinkClass}>Contact</rrd.NavLink>
              </div>
            </nav>
            <div className="flex items-center">
               <button
                onClick={toggleDarkMode}
                className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              </button>

              <div className="hidden md:flex items-center ml-2 space-x-2">
                {user ? (
                    <>
                        {isPremium ? (
                             <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold/20 text-xs font-semibold text-gold">
                                <SparklesIcon className="w-4 h-4"/>
                                Premium Member
                            </span>
                        ) : (
                            <rrd.NavLink to="/pricing" className="bg-gold text-navy px-4 py-2 rounded-md font-semibold text-base hover:opacity-90 transition-opacity">Upgrade</rrd.NavLink>
                        )}
                        <button onClick={handleLogout} className="px-4 py-2 rounded-md text-base font-medium text-dark-gray dark:text-light-neutral hover:text-gold dark:hover:text-gold transition-colors">Logout</button>
                    </>
                ) : (
                  <div className="flex items-center space-x-2">
                    <rrd.NavLink to="/login" className="px-4 py-2 rounded-md text-base font-medium text-dark-gray dark:text-light-neutral hover:text-gold dark:hover:text-gold transition-colors">Login</rrd.NavLink>
                    <rrd.NavLink to="/signup" className="bg-gold text-navy px-4 py-2 rounded-md font-semibold text-base hover:opacity-90 transition-opacity">Sign Up</rrd.NavLink>
                  </div>
                )}
              </div>

              {/* Hamburger Menu Button */}
              <div className="md:hidden ml-2">
                  <button 
                      onClick={() => setIsMenuOpen(!isMenuOpen)}
                      className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold"
                      aria-controls="mobile-menu"
                      aria-expanded={isMenuOpen}
                  >
                      <span className="sr-only">Open main menu</span>
                      {isMenuOpen ? <XMarkIcon className="block h-6 w-6" /> : <HamburgerIcon className="block h-6 w-6" />}
                  </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        aria-hidden={!isMenuOpen}
      >
        <div className="absolute inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)}></div>
        <div className={`fixed top-0 right-0 h-full w-64 bg-light-neutral dark:bg-navy shadow-lg p-5 transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center mb-6">
              <span className="font-heading font-bold text-lg text-navy dark:text-white">Menu</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                  <XMarkIcon className="h-6 w-6"/>
              </button>
          </div>
          <nav className="space-y-2">
            <rrd.NavLink to="/" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Home</rrd.NavLink>
            <rrd.NavLink to="/acts" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Acts</rrd.NavLink>
            <rrd.NavLink to="/case-analysis" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Case Analysis</rrd.NavLink>
            <rrd.NavLink to="/pricing" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Pricing</rrd.NavLink>
            <rrd.NavLink to="/legal-updates" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Legal Updates</rrd.NavLink>
            <rrd.NavLink to="/legal-documents" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Documents</rrd.NavLink>
            {user && <rrd.NavLink to="/dashboard" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Dashboard</rrd.NavLink>}
            <rrd.NavLink to="/about" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>About</rrd.NavLink>
            <rrd.NavLink to="/contact" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Contact</rrd.NavLink>

            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
              {user ? (
                <div className="space-y-2">
                  {!isPremium && <rrd.NavLink to="/pricing" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Upgrade to Premium</rrd.NavLink>}
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-md text-lg font-medium text-dark-gray dark:text-light-neutral hover:bg-gray-200 dark:hover:bg-gray-700">Logout</button>
                </div>
              ) : (
                <>
                  <rrd.NavLink to="/login" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Login</rrd.NavLink>
                  <rrd.NavLink to="/signup" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>Sign Up</rrd.NavLink>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Header;