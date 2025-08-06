import React, { useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { RegisterForm } from '../../components/auth/RegisterForm';
import { cn } from '../../utils';
import { UserRole } from '../../types/auth';

interface RegisterPageProps {
  className?: string;
}

/**
 * Registration page with form and navigation
 */
export const RegisterPage: React.FC<RegisterPageProps> = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  // Get default role from URL params or location state
  const searchParams = new URLSearchParams(location.search);
  const roleParam = searchParams.get('role') as UserRole;
  const defaultRole = roleParam || (location.state as any)?.defaultRole;

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const handleRegistrationSuccess = () => {
    // For lawyers, redirect to onboarding
    if (defaultRole === UserRole.LAWYER) {
      navigate('/lawyer/onboarding', { replace: true });
    } else {
      // For consumers, redirect to dashboard or intended page
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  };

  const handleLoginClick = () => {
    navigate('/auth/login', { 
      state: { from: location.state?.from } 
    });
  };

  return (
    <div className={cn('min-h-screen bg-gradient-to-br from-accent-50 to-primary-50', className)}>
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-xl font-bold text-neutral-900">LegalMatch</span>
            </Link>
            
            <nav className="flex items-center space-x-4">
              <Link 
                to="/about" 
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                About
              </Link>
              <Link 
                to="/how-it-works" 
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                How It Works
              </Link>
              <Link 
                to="/auth/login" 
                className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
              >
                Sign In
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Left Side - Marketing Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-bold text-neutral-900 mb-6">
                Join
                <span className="text-primary-600 block">LegalMatch</span>
              </h1>
              
              <p className="text-xl text-neutral-600 mb-8 leading-relaxed">
                Whether you're seeking legal services or providing them, LegalMatch connects 
                the right people at the right time.
              </p>

              {/* Benefits for different user types */}
              <div className="space-y-8">
                {/* For Clients */}
                <div className="bg-white rounded-lg p-6 shadow-sm border border-neutral-200">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">For Clients</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-neutral-600">
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Find qualified lawyers in your area</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Compare reviews and pricing</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Book consultations online</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Secure messaging and document sharing</span>
                    </li>
                  </ul>
                </div>

                {/* For Lawyers */}
                <div className="bg-white rounded-lg p-6 shadow-sm border border-neutral-200">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">For Lawyers</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-neutral-600">
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Expand your client base</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Manage appointments and availability</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Professional profile showcase</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>Integrated billing and payments</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Trust indicators */}
              <div className="mt-8 pt-8 border-t border-neutral-200">
                <div className="flex items-center justify-center lg:justify-start space-x-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-600">1000+</div>
                    <div className="text-sm text-neutral-600">Verified Lawyers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-600">5000+</div>
                    <div className="text-sm text-neutral-600">Happy Clients</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-600">4.8★</div>
                    <div className="text-sm text-neutral-600">Average Rating</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Registration Form */}
            <div className="flex justify-center lg:justify-end">
              <RegisterForm
                onSuccess={handleRegistrationSuccess}
                onLoginClick={handleLoginClick}
                defaultRole={defaultRole}
                className="w-full max-w-md"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold text-neutral-900 mb-4">LegalMatch</h3>
              <p className="text-sm text-neutral-600">
                Connecting clients with qualified legal professionals across South Africa.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-neutral-900 mb-3">For Clients</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><Link to="/find-lawyers" className="hover:text-neutral-900">Find Lawyers</Link></li>
                <li><Link to="/how-it-works" className="hover:text-neutral-900">How It Works</Link></li>
                <li><Link to="/legal-guides" className="hover:text-neutral-900">Legal Guides</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-neutral-900 mb-3">For Lawyers</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><Link to="/join-as-lawyer" className="hover:text-neutral-900">Join as Lawyer</Link></li>
                <li><Link to="/lawyer-resources" className="hover:text-neutral-900">Resources</Link></li>
                <li><Link to="/pricing" className="hover:text-neutral-900">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-neutral-900 mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><Link to="/help" className="hover:text-neutral-900">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-neutral-900">Contact Us</Link></li>
                <li><Link to="/privacy" className="hover:text-neutral-900">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-neutral-900">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-neutral-200 mt-8 pt-8 text-center">
            <p className="text-sm text-neutral-500">
              © 2024 LegalMatch. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RegisterPage;