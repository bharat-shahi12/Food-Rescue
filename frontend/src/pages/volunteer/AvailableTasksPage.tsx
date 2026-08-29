import { useState, useEffect } from 'react';
import { pickupService } from '../../services/pickupService';
import { useWebSocket } from '../../websocket/WebSocketProvider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const AvailableTasksPage = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);


  const { subscribe } = useWebSocket();

  const fetchTasks = async () => {
    try {
      const data = await pickupService.getAvailablePickups();
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch available tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    const subscription = subscribe('/topic/events', (event) => {
      if (event.type === 'CLAIM_APPROVED') {
        // A new pickup task was generated. Refresh list.
        fetchTasks();
      } else if (event.type === 'PICKUP_ACCEPTED') {
        // Remove from available feed instantly to prevent double booking
        setTasks((prev) => prev.filter((t) => t.id !== event.referenceId));
      }
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [subscribe]);

  const handleAcceptClick = (id: number) => {
    confirmAccept(id);
  };

  const confirmAccept = async (taskId: number) => {
    if (!taskId) return;
    
    setAcceptingId(taskId);
    try {
      await pickupService.acceptPickup(taskId);
      alert('Task accepted successfully!');
      fetchTasks();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to accept task');
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Available Pickups</h1>
        <p className="text-gray-600">Help deliver food from donors to NGOs</p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500 text-lg">No pickup tasks available right now.</p>
            <p className="text-gray-400 mt-2">Check back later!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tasks.map((task) => (
            <Card key={task.id} className="overflow-hidden">
              <div className="h-2 bg-warm"></div>
              <CardHeader className="bg-gray-50 pb-4 border-b">
                <div className="flex justify-between">
                  <CardTitle className="text-lg">{task.donation?.title}</CardTitle>
                  <span className="font-bold text-gray-900">{task.donation?.quantity} {task.donation?.unit}</span>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-[11px] before:w-0.5 before:bg-gray-200">
                  <div className="relative">
                    <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full border-4 border-white bg-forest"></div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Pickup Location</p>
                    <p className="font-medium text-gray-900">{task.pickupAddress}</p>
                    <p className="text-sm text-gray-500 mt-1">Between: {new Date(task.donation?.pickupStartTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(task.donation?.pickupEndTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full border-4 border-white bg-warm"></div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Delivery Location</p>
                    {/* Since we don't have recipient address tightly coupled in this simple model, we just use a placeholder or state that it will be revealed upon acceptance */}
                    <p className="font-medium text-gray-900">Recipient Organization</p>
                    <p className="text-sm text-gray-500 mt-1">Full details revealed after accepting.</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 pt-4">
                <Button 
                  fullWidth 
                  onClick={() => handleAcceptClick(task.id)}
                  isLoading={acceptingId === task.id}
                >
                  Accept Delivery Task
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}


    </div>
  );
};

export default AvailableTasksPage;
