import { useState, useEffect } from 'react';
import { pickupService } from '../../services/pickupService';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import LiveMap from '../../components/ui/LiveMap';
import { wsService } from '../../services/websocketService';

const MyTasksPage = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentLat, setCurrentLat] = useState(28.6139); // Default to Delhi
  const [currentLng, setCurrentLng] = useState(77.2090);
  const [trackingEnabled, setTrackingEnabled] = useState(false);

  const [rfidTag, setRfidTag] = useState<string>('');

  const fetchTasks = async () => {
    try {
      const data = await pickupService.getMyPickups();
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch my tasks', err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    // Connect websocket
    wsService.connect();

    let watchId: number;
    if (trackingEnabled && 'geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setCurrentLat(lat);
          setCurrentLng(lng);
          
          // Publish live location for each active task
          tasks.filter(t => t.status === 'ACCEPTED' || t.status === 'COLLECTED').forEach(task => {
            if (task.donation && task.donation.id) {
              wsService.publish(`/app/location/${task.donation.id}`, {
                latitude: lat,
                longitude: lng,
                volunteerEmail: localStorage.getItem('email') || 'volunteer'
              });
            }
          });
        },
        (error) => {
          console.error("Error watching position", error);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      // We do not disconnect ws here in case other components need it, 
      // but ideally we manage connections globally.
    };
  }, [trackingEnabled, tasks]);

  const handleStatusUpdate = async (id: number, action: 'collect' | 'deliver') => {
    try {
      if (action === 'collect') {
        await pickupService.markCollected(id);
      } else {
        await pickupService.markDelivered(id);
      }
      fetchTasks();
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to mark as ${action}ed`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-600">Manage your accepted deliveries</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={fetchTasks} className="flex items-center gap-2 h-11">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            Refresh Live State
          </Button>
          <div className="flex items-center space-x-3 bg-white p-3 rounded-lg border shadow-sm">
            <span className="text-sm font-medium text-gray-700">Live GPS Tracking:</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={trackingEnabled} onChange={() => setTrackingEnabled(!trackingEnabled)} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-forest"></div>
            </label>
          </div>
        </div>
      </div>

      {trackingEnabled && (
        <div className="mb-6">
          <LiveMap volunteerLat={currentLat} volunteerLng={currentLng} showVolunteer={true} />
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading your tasks...</div>
      ) : tasks.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500 text-lg">You haven't accepted any tasks yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card key={task.id} className="border-l-4 border-l-forest">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{task.donation?.title}</h3>
                        <p className="text-sm font-medium text-forest mt-1">Status: {task.status}</p>
                      </div>
                      <div className="bg-gray-100 rounded-lg px-4 py-2 text-center">
                        <div className="text-xs text-gray-500 uppercase font-bold">Quantity</div>
                        <div className="font-bold text-gray-900">{task.donation?.quantity} {task.donation?.unit}</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                      <div>
                        <div className="text-sm font-bold text-gray-500 uppercase mb-1">Pickup From</div>
                        <div className="font-medium text-gray-900">{task.donation?.donor?.name}</div>
                        <div className="text-sm text-gray-600">{task.pickupAddress}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-500 uppercase mb-1">Deliver To</div>
                        <div className="font-medium text-gray-900">Recipient Organization</div>
                        <div className="text-sm text-gray-600">{task.deliveryAddress || "Address revealed by system/donor"}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full md:w-48 flex flex-col justify-center gap-3">
                    {task.status === 'ACCEPTED' && (
                      <Button onClick={() => handleStatusUpdate(task.id, 'collect')} className="w-full">
                        Mark as Collected
                      </Button>
                    )}
                    {task.status === 'COLLECTED' && (
                      <Button onClick={() => handleStatusUpdate(task.id, 'deliver')} className="w-full bg-forest">
                        Mark as Delivered
                      </Button>
                    )}
                    {task.status === 'DELIVERED' && (
                      <Badge variant="info" className="justify-center py-2 text-sm">Delivery Completed</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasksPage;
