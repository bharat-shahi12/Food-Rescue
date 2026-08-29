import { Link } from 'react-router-dom';
import { AnimatedCounter } from '../components/AnimatedCounter';

const LandingPage = () => {
  return (
    <div className="flex flex-col flex-grow bg-bg-primary relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[-5%] w-[500px] h-[500px] bg-gradient-to-tr from-forest-deep to-forest opacity-40 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[5%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-bl from-forest-dark to-fresh-dark opacity-30 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '10s' }}></div>
      </div>
      
      {/* Main Content Area */}
      <section className="relative z-10 flex-grow flex flex-col justify-center py-20 min-h-[calc(100vh-64px)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight drop-shadow-sm">
                <span className="block mb-2 text-white">RESCUE FOOD.</span>
                <span className="block mb-2 text-transparent bg-clip-text bg-gradient-to-r from-forest to-fresh">FEED PEOPLE.</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-warm to-warm-dark">
                  SAVE THE PLANET. 🌍
                </span>
              </h1>
              
              <p className="text-xl sm:text-2xl text-slate-300 mb-10 font-medium border-l-4 border-forest pl-4">
                AI-powered surplus food redistribution.
              </p>
              
              <div className="flex flex-col sm:flex-row flex-wrap gap-6 mb-16">
                <Link to="/register/donor" className="group flex items-center justify-center gap-3 bg-gradient-to-r from-warm to-warm-dark text-white font-extrabold text-xl px-8 py-4 rounded-2xl hover:shadow-[0_10px_25px_rgba(249,115,22,0.4)] hover:-translate-y-1 transition-all duration-300">
                  <span className="text-2xl group-hover:scale-110 transition-transform">🍱</span> Donate Food
                </Link>
                <Link to="/find-food" className="group flex items-center justify-center gap-3 bg-white/5 backdrop-blur-sm border-2 border-white/10 text-white font-extrabold text-xl px-8 py-4 rounded-2xl hover:bg-white/10 hover:border-forest-light transition-all duration-300 shadow-sm">
                  <span className="text-2xl group-hover:scale-110 transition-transform">🔎</span> Find Food
                </Link>
                <Link to="/live-operations" className="group flex items-center justify-center gap-3 bg-white/5 backdrop-blur-sm border-2 border-white/10 text-white font-extrabold text-xl px-8 py-4 rounded-2xl hover:bg-white/10 hover:border-fresh transition-all duration-300 shadow-sm">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fresh opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-fresh"></span>
                  </span>
                  Live Ops
                </Link>
              </div>

              {/* Progress / Status Hint */}
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm py-3 px-5 rounded-full inline-flex w-max shadow-sm border border-white/10">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-charcoal border-2 border-charcoal flex items-center justify-center text-xs">🧑‍🍳</div>
                  <div className="w-8 h-8 rounded-full bg-charcoal border-2 border-charcoal flex items-center justify-center text-xs">🚚</div>
                  <div className="w-8 h-8 rounded-full bg-charcoal border-2 border-charcoal flex items-center justify-center text-xs">❤️</div>
                </div>
                <div className="text-sm text-slate-300 font-bold">
                  Join <span className="text-forest">500+</span> active volunteers today.
                </div>
              </div>
            </div>

            {/* Right Content (Stats Panel) */}
            <div className="lg:col-span-5 relative">
              <div className="absolute inset-0 bg-gradient-to-b from-forest/20 to-transparent rounded-[2.5rem] transform rotate-3 scale-105 -z-10"></div>
              <div className="bg-white/5 backdrop-blur-md p-8 sm:p-10 relative overflow-hidden rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group hover:border-white/20 transition-all duration-500">
                <div className="flex flex-col gap-10">
                  
                  {/* Stat 1 */}
                  <div className="flex items-center gap-6 group/stat">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-sm group-hover/stat:scale-110 group-hover/stat:border-forest transition-all duration-300">
                      🍱
                    </div>
                    <div>
                      <div className="text-4xl font-extrabold text-white flex items-center gap-1">
                        <AnimatedCounter end={12850} duration={2500} /><span className="text-forest">+</span>
                      </div>
                      <div className="text-sm text-slate-400 font-extrabold tracking-widest uppercase mt-1">Meals Rescued</div>
                    </div>
                  </div>

                  <div className="h-px bg-white/10 w-full"></div>

                  {/* Stat 2 */}
                  <div className="flex items-center gap-6 group/stat">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-sm group-hover/stat:scale-110 group-hover/stat:border-forest transition-all duration-300">
                      🏠
                    </div>
                    <div>
                      <div className="text-4xl font-extrabold text-white">
                        <AnimatedCounter end={184} duration={2000} />
                      </div>
                      <div className="text-sm text-slate-400 font-extrabold tracking-widest uppercase mt-1">NGOs Helped</div>
                    </div>
                  </div>

                  <div className="h-px bg-white/10 w-full"></div>

                  {/* Stat 3 */}
                  <div className="flex items-center gap-6 group/stat">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-sm group-hover/stat:scale-110 group-hover/stat:border-forest transition-all duration-300">
                      🚚
                    </div>
                    <div>
                      <div className="text-4xl font-extrabold text-white flex items-center gap-3">
                        <AnimatedCounter end={327} duration={2000} />
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warm opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-warm"></span>
                        </span>
                      </div>
                      <div className="text-sm text-slate-400 font-extrabold tracking-widest uppercase mt-1">Live Rescues</div>
                    </div>
                  </div>
                  
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
