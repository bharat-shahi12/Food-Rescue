import { Card, CardContent } from './ui/Card';

interface TimelineEvent {
  label: string;
  isCompleted: boolean;
  isActive: boolean;
}

export const LiveRescueTimeline = ({ status }: { status: string }) => {
  // Ordered statuses to show progress
  const statuses = [
    'AVAILABLE',
    'RESERVED', // NGO Claimed & Approved
    'PICKUP_ASSIGNED',
    'COLLECTED',
    'DROPPED_OFF',
    'DELIVERED' // Final
  ];

  const labels = [
    'Donation Created',
    'NGO Selected',
    'Volunteer Assigned',
    'Food Collected',
    'In Transit',
    'Delivered'
  ];

  let currentIndex = statuses.indexOf(status);
  // PENDING state (NGO claimed, waiting donor approval) sits between AVAILABLE and RESERVED visually
  if (status === 'PENDING') {
    currentIndex = 0; // The previous step is completed, but we haven't reached RESERVED yet.
  }

  const events: TimelineEvent[] = labels.map((label, idx) => ({
    label,
    isCompleted: idx < currentIndex || (idx === currentIndex && status !== 'AVAILABLE' && status !== 'PENDING'),
    isActive: idx === currentIndex
  }));

  if (status === 'DELIVERED') {
      events.forEach(e => e.isCompleted = true);
      events[events.length - 1].isActive = true;
  }

  return (
    <Card className="mt-6 border-gray-200 shadow-sm">
      <CardContent className="p-6">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-6">Live Rescue Status</h3>
        
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-200"></div>

          <ul className="space-y-6">
            {events.map((event, idx) => (
              <li key={idx} className="relative flex items-center gap-4">
                <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border-2 
                  ${event.isCompleted 
                    ? 'bg-forest border-forest text-white' 
                    : event.isActive 
                      ? 'bg-white border-forest text-forest' 
                      : 'bg-white border-gray-300 text-transparent'}`}
                >
                  {event.isCompleted && (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                  )}
                  {event.isActive && !event.isCompleted && (
                     <div className="w-2 h-2 bg-forest rounded-full"></div>
                  )}
                </div>
                <span className={`text-sm font-medium ${event.isCompleted || event.isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                  {event.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
