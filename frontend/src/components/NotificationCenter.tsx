import { useState, useEffect, useRef } from 'react';
import { useWebSocket } from '../websocket/WebSocketProvider';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: Date;
  type: 'DONATION' | 'VOLUNTEER' | 'DELIVERY' | 'SYSTEM';
  read: boolean;
}

export const NotificationCenter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const { subscribe } = useWebSocket();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Add some initial mock notifications for the hackathon feel
    setNotifications([
      { id: '1', title: 'Welcome to Food Bridge', message: 'You are now ready to make an impact.', time: new Date(), type: 'SYSTEM', read: false }
    ]);
    
    // Subscribe to events
    const subscription = subscribe('/topic/events', (event: any) => {
      const newNotif: NotificationItem = {
        id: Math.random().toString(36).substr(2, 9),
        title: getTitleForEvent(event.type),
        message: getMessageForEvent(event),
        time: new Date(),
        type: getTypeForEvent(event.type),
        read: false
      };
      setNotifications(prev => [newNotif, ...prev]);
    });

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, [subscribe]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTitleForEvent = (type: string) => {
    switch (type) {
      case 'DONATION_CREATED': return 'New Donation';
      case 'PICKUP_ACCEPTED': return 'Volunteer Assigned';
      case 'FOOD_DELIVERED': return 'Food Delivered';
      case 'DONATION_CLAIMED': return 'Claim Request';
      default: return 'Update';
    }
  };

  const getMessageForEvent = (event: any) => {
    if (event.type === 'DONATION_CREATED') return 'A new donation is available near you.';
    if (event.type === 'PICKUP_ACCEPTED') return 'A volunteer has accepted the rescue task.';
    if (event.type === 'FOOD_DELIVERED') return 'Food has safely reached the NGO.';
    return 'There is an update on your food rescue.';
  };

  const getTypeForEvent = (type: string): 'DONATION' | 'VOLUNTEER' | 'DELIVERY' | 'SYSTEM' => {
    if (type.includes('DONATION')) return 'DONATION';
    if (type.includes('PICKUP')) return 'VOLUNTEER';
    if (type.includes('DELIVERED')) return 'DELIVERY';
    return 'SYSTEM';
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'DONATION': return '🟢';
      case 'VOLUNTEER': return '🚚';
      case 'DELIVERY': return '❤️';
      default: return '🔔';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-forest transition-colors rounded-full hover:bg-forest/10 focus:outline-none"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 border-2 border-white rounded-full animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-800">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs text-forest font-semibold hover:underline">
                Mark all read
              </button>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">No notifications yet</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {notifications.map(notif => (
                  <li 
                    key={notif.id} 
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${notif.read ? 'opacity-70' : 'bg-blue-50/30'}`}
                    onClick={() => {
                      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
                    }}
                  >
                    <div className="flex gap-3">
                      <div className="text-xl shrink-0 mt-1">{getIconForType(notif.type)}</div>
                      <div>
                        <p className={`text-sm ${notif.read ? 'font-medium text-gray-700' : 'font-bold text-gray-900'}`}>
                          {notif.title}
                        </p>
                        <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {notif.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="p-2 border-t border-gray-100 text-center bg-gray-50">
            <button className="text-xs text-gray-500 font-medium hover:text-gray-700">View all notifications</button>
          </div>
        </div>
      )}
    </div>
  );
};
