
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { NotificationCenter } from '../components/NotificationCenter';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('role')?.toLowerCase() || '';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const getNavLinks = () => {
    switch (role) {
      case 'donor':
        return [
          { name: 'Dashboard', path: '/donor/dashboard' },
          { name: 'My Donations', path: '/donor/donations' },
          { name: 'Requests', path: '/donor/requests' },
          { name: 'Donate Food', path: '/donor/donations/new' },
        ];
      case 'recipient':
        return [
          { name: 'Dashboard', path: '/recipient/dashboard' },
          { name: 'Find Food', path: '/find-food' },
          { name: 'My Claims', path: '/recipient/claims' },
        ];
      case 'volunteer':
        return [
          { name: 'Dashboard', path: '/volunteer/dashboard' },
          { name: 'Available Tasks', path: '/volunteer/tasks' },
          { name: 'My Tasks', path: '/volunteer/my-tasks' },
        ];
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard' },
          { name: 'Users', path: '/admin/users' },
          { name: 'System Operations', path: '/admin/settings' },
        ];
      default:
        return [];
    }
  };

  const links = getNavLinks();

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <Link to="/" className="text-xl font-bold text-forest">FOODBRIDGE</Link>
        </div>
        <div className="p-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {role} panel
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-forest/10 text-forest' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Desktop Header */}
        <header className="hidden md:flex h-16 bg-white border-b border-gray-200 items-center justify-end px-8 space-x-4">
          <NotificationCenter />
          <div className="h-8 w-8 rounded-full bg-forest text-white flex items-center justify-center font-bold">
            {role.charAt(0).toUpperCase()}
          </div>
        </header>

        {/* Mobile Header (simplified) */}
        <header className="md:hidden h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <Link to="/" className="text-xl font-bold text-forest">FOODBRIDGE</Link>
          <div className="flex items-center space-x-2">
            <NotificationCenter />
            <button onClick={handleLogout} className="text-sm text-red-600 font-medium ml-2">Logout</button>
          </div>
        </header>

        {/* Mobile Nav */}
        <div className="md:hidden bg-white border-b border-gray-200 overflow-x-auto">
          <nav className="flex px-4 py-2 space-x-4 min-w-max">
            {links.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap ${
                    isActive ? 'bg-forest/10 text-forest' : 'text-gray-600'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
