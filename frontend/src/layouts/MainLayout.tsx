
import { Link, Outlet, useNavigate } from 'react-router-dom';

const MainLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary font-sans">
      <header className="sticky top-0 z-50 bg-charcoal/90 backdrop-blur-md border-b border-forest-light/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="text-fresh">🌱</span> FOOD<span className="text-forest">RESCUE</span>
              </Link>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-white/80 font-semibold hover:text-white transition-colors">Home</Link>
              <Link to="/find-food" className="text-white/80 font-semibold hover:text-white transition-colors">Explore</Link>
              <Link to="/#about" className="text-white/80 font-semibold hover:text-white transition-colors">Impact</Link>
            </nav>
            <div className="flex items-center space-x-4">
              {token ? (
                <>
                  <Link 
                    to={`/${role?.toLowerCase()}/dashboard`}
                    className="text-forest-dark font-medium hover:text-forest transition-colors"
                  >
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-white/80 hover:text-white px-5 py-2 font-bold transition-colors">Login</Link>
                  <Link to="/register" className="bg-gradient-to-r from-warm to-warm-dark text-white px-6 py-2 rounded-full font-bold shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:shadow-[0_0_20px_rgba(249,115,22,0.5)] hover:-translate-y-0.5 transition-all">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-charcoal text-slate-300 py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold tracking-tight mb-4 text-white">
              FOOD<span className="text-forest">RESCUE</span>
            </h3>
            <p className="text-slate-400">AI-Powered Food Redistribution 🚀</p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/find-food" className="hover:text-forest transition-colors">Find Food</Link></li>
              <li><Link to="/register" className="hover:text-forest transition-colors">Donate Food</Link></li>
              <li><Link to="/register" className="hover:text-forest transition-colors">Volunteer</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#" className="hover:text-forest transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-forest transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-forest transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Connect</h4>
            <p className="text-slate-400 mb-4">Join our newsletter to stay updated.</p>
            <div className="flex">
              <input type="email" placeholder="Email address" className="px-4 py-2 w-full rounded-l-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-forest" />
              <button className="bg-gradient-to-r from-forest to-forest-dark text-white font-bold px-4 py-2 rounded-r-lg hover:from-forest-dark hover:to-forest-deep transition-all shadow-sm">Subscribe</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/5 text-center text-slate-500 font-medium">
          &copy; {new Date().getFullYear()} FoodRescue. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
