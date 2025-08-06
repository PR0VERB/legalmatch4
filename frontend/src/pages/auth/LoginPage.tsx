import React, { useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoginForm } from '../../components/auth/LoginForm';
import { cn } from '../../utils';

interface LoginPageProps {
  className?: string;
}

/**
 * Login page with form and navigation
 */
export const LoginPage: React.FC<LoginPageProps> = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const handleLoginSuccess = () => {
    const from = (location.state as any)?.from?.pathname || '/dashboard';
    navigate(from, { replace: true });
  };

  const handleRegisterClick = () => {
    navigate('/auth/register', { 
      state: { from: location.state?.from } 
    });
  };

  return (
    <div className={cn('min-h-screen bg-gradient-to-br from-primary-50 to-accent-50', className)}>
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
                to="/auth/register" 
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                Sign Up
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Marketing Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-bold text-neutral-900 mb-6">
                Connect with
                <span className="text-primary-600 block">Qualified Lawyers</span>
              </h1>
              
              <p className="text-xl text-neutral-600 mb-8 leading-relaxed">
                Find the right legal professional for your needs. Get matched with experienced lawyers 
                who specialize in your specific legal requirements.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-neutral-700">Verified and qualified lawyers</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-neutral-700">Secure and confidential consultations</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-neutral-700">Transparent pricing and reviews</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm border border-neutral-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-neutral-900">Trusted by thousands</h3>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-neutral-600">
                  "LegalMatch helped me find the perfect lawyer for my case. The process was simple and transparent."
                </p>
                <p className="text-xs text-neutral-500 mt-2">- Sarah M., Cape Town</p>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex justify-center lg:justify-end">
              <LoginForm
                onSuccess={handleLoginSuccess}
                onRegisterClick={handleRegisterClick}
                className="w-full max-w-md"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200">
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

export default LoginPage;