import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

const VolunteerLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, role } = await authService.login({ email, password });
      if (role !== 'VOLUNTEER') {
        setError('This account is not a Volunteer. Please use the correct login page.');
        setLoading(false);
        return;
      }
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      navigate('/volunteer/dashboard');
    } catch (err: any) {
      const errorData = err.response?.data;
      setError(typeof errorData === 'string' ? errorData : errorData?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel with Food Donation Impact Background */}
      <div 
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative flex-col justify-between p-12 text-white"
        style={{ backgroundImage: `url('/food_donation_impact.jpg')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-orange-950/90 via-black/40 to-orange-950/60 backdrop-blur-[1px]"></div>
        <div className="relative z-10">
          <Link to="/" className="text-3xl font-extrabold tracking-wider drop-shadow-md text-orange-350">🥗 FOODBRIDGE</Link>
        </div>
        <div className="relative z-10">
          <div className="text-6xl mb-6 drop-shadow-lg">🏍️</div>
          <h1 className="text-5xl font-black mb-4 leading-tight drop-shadow-lg">Welcome back,<br />Delivery Hero!</h1>
          <p className="text-gray-150 text-lg leading-relaxed max-w-md drop-shadow-md">
            You're the final mile that gets food from donors to families. Your deliveries create real impact every single day.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-lg">
              <div className="text-3xl font-black text-orange-300">680+</div>
              <div className="text-gray-200 text-sm mt-1 font-medium">Deliveries Made</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-lg">
              <div className="text-3xl font-black text-orange-300">90+</div>
              <div className="text-gray-200 text-sm mt-1 font-medium">Active Volunteers</div>
            </div>
          </div>
        </div>
        <p className="relative z-10 text-gray-300 text-sm font-medium">© 2026 FoodBridge. All rights reserved.</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <Link to="/" className="text-2xl font-bold text-orange-600">🥗 FoodBridge</Link>
          </div>

          <div className="mb-2">
            <span className="inline-block bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1 rounded-full">VOLUNTEER PORTAL</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Sign in</h2>
          <p className="text-gray-500 mb-8">Enter your volunteer account credentials below</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-6 text-sm">{error}</div>
          )}

          <button 
            type="button"
            onClick={() => {
              setEmail('volunteer@foodrescue.com');
              setPassword('volunteer123');
            }}
            className="w-full bg-orange-50 border border-orange-200 hover:bg-orange-100 rounded-xl p-4 mb-6 text-left cursor-pointer transition-all active:scale-[0.98]"
          >
            <p className="text-xs font-semibold text-orange-700 mb-1">✨ Browser autofilled? Click here to fill defaults</p>
            <p className="text-sm text-orange-700 font-mono">volunteer@foodrescue.com  /  volunteer123</p>
          </button>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white text-gray-900 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white text-gray-900 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In as Volunteer'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register/volunteer" className="text-orange-600 font-semibold hover:underline">
              Sign up here
            </Link>
          </p>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <p className="text-center text-xs text-gray-400 mb-3">Sign in as a different role</p>
            <div className="flex gap-3 justify-center">
              <Link to="/login/donor" className="text-xs font-medium px-4 py-2 border border-green-300 text-green-600 rounded-lg hover:bg-green-50 transition">Donor</Link>
              <Link to="/login/ngo" className="text-xs font-medium px-4 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 transition">NGO / Recipient</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerLoginPage;
