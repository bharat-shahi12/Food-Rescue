import { Link } from 'react-router-dom';

const LoginPage = () => {
  return (
    <div className="min-h-screen bg-[#f9fae8] relative overflow-hidden flex flex-col font-sans">
      
      {/* Navbar Area */}
      <nav className="flex justify-between items-center p-6 lg:px-12 relative z-20">
        <div className="flex items-center gap-3">
          <div className="text-brand-orange text-4xl">🫶</div>
          <div className="font-handdrawn text-4xl text-brand-orange font-bold tracking-widest">FOODBRIDGE</div>
        </div>
        
        <div className="hidden md:flex gap-8 font-bold text-sm tracking-widest">
          <Link to="/" className="text-charcoal hover:text-brand-orange transition-colors uppercase">Home</Link>
          <Link to="/about" className="text-charcoal hover:text-brand-orange transition-colors uppercase">About</Link>
          <Link to="/contact" className="text-charcoal hover:text-brand-orange transition-colors uppercase">Contact</Link>
        </div>
        
        <div>
          <Link to="/find-food" className="handdrawn-btn-orange">
            DONATE NOW
          </Link>
        </div>
      </nav>

      {/* Main Hero Content */}
      <div className="flex-1 flex flex-col lg:flex-row relative z-10 px-6 lg:px-12 pt-10 pb-40">
        
        {/* Left Content */}
        <div className="w-full lg:w-1/2 pt-10 lg:pr-10 relative">
          <h1 className="text-5xl lg:text-7xl font-sans font-medium text-charcoal mb-2">Be the Reason</h1>
          <h1 className="text-6xl lg:text-8xl font-sans font-black text-brand-red mb-16" style={{ WebkitTextStroke: '2px #ff3c00' }}>
            Behind One's Smile
          </h1>

          {/* Signboard for Login Options */}
          <div className="relative mt-8 inline-block">
            {/* Flower decoration behind signboard */}
            <div className="absolute -top-12 -left-12 text-[#ff6a00] text-8xl -z-10 rotate-12 opacity-80">✿</div>
            
            <div className="handdrawn-card bg-[#ff8c3b] p-8 md:p-10 max-w-lg relative z-10">
              <h2 className="font-handdrawn text-3xl mb-6 text-center text-charcoal">CHOOSE YOUR PORTAL TO LOGIN:</h2>
              
              <div className="space-y-4">
                <Link to="/login/donor" className="block font-handdrawn text-2xl text-center border-b-2 border-charcoal pb-2 hover:text-white transition-colors">
                  I'm a Donor 🍱
                </Link>
                <Link to="/login/ngo" className="block font-handdrawn text-2xl text-center border-b-2 border-charcoal pb-2 hover:text-white transition-colors">
                  I'm an NGO / Recipient 🏠
                </Link>
                <Link to="/login/volunteer" className="block font-handdrawn text-2xl text-center pb-2 hover:text-white transition-colors">
                  Volunteer Portal
                </Link>
              </div>
              
              {/* Signboard stick */}
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-4 h-16 bg-[#8b4513] border-2 border-charcoal -z-10"></div>
            </div>
          </div>
        </div>

        {/* Right Content - Images */}
        <div className="w-full lg:w-1/2 relative mt-20 lg:mt-0 flex justify-center items-center">
          
          <div className="relative w-full max-w-md aspect-square">
            {/* Decorative Hearts */}
            <div className="absolute top-0 right-10 text-brand-red font-handdrawn text-3xl rotate-12">♡</div>
            <div className="absolute top-10 right-0 text-brand-red font-handdrawn text-4xl -rotate-12">♡</div>
            
            {/* Top Image Bubble */}
            <div className="absolute -top-10 left-1/4 w-48 h-48 rounded-full overflow-hidden border-[3px] border-charcoal z-20"
                 style={{ backgroundImage: "url('/images/dashboard-ngo.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
            </div>
            
            {/* Main Image Bubble */}
            <div className="absolute top-20 left-0 w-80 h-80 rounded-full overflow-hidden border-[3px] border-charcoal z-10"
                 style={{ backgroundImage: "url('/images/dashboard-volunteer.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
            </div>
            
            {/* Grass decoration near images */}
            <div className="absolute bottom-10 -left-10 text-brand-green text-6xl -z-10">🌿</div>
          </div>
        </div>
      </div>

      {/* Decorative Bottom Grass */}
      <div className="absolute bottom-0 left-0 w-full h-32 z-30 pointer-events-none flex items-end">
        {/* Simple CSS Grass pattern using repeating linear gradients and SVG */}
        <div className="w-full h-24 bg-brand-green border-t-2 border-charcoal relative">
          <svg className="absolute bottom-full left-0 w-full h-16" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M0 100 L5 20 L10 100 L15 40 L20 100 L25 10 L30 100 L35 30 L40 100 L45 50 L50 100 L55 20 L60 100 L65 40 L70 100 L75 10 L80 100 L85 30 L90 100 L95 50 L100 100 Z" fill="#79d628" stroke="#1a1a1a" strokeWidth="1"/>
          </svg>
        </div>
      </div>
      
      {/* Decorative Sun */}
      <div className="absolute bottom-8 left-20 z-40">
        <div className="w-16 h-16 bg-yellow-400 rounded-full border-2 border-charcoal flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-charcoal rounded-full border-t-transparent border-r-transparent animate-spin"></div>
        </div>
      </div>

    </div>
  );
};

export default LoginPage;
