import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';

interface VolunteerRecommendation {
  volunteerId: number;
  volunteerName: string;
  distanceKm: number;
  matchScore: number;
  reasons: string[];
  totalRouteKm: number;
}

interface SmartVolunteerRecommendationsProps {
  taskId: number;
}

export const SmartVolunteerRecommendations = ({ taskId }: SmartVolunteerRecommendationsProps) => {
  const [recommendations, setRecommendations] = useState<VolunteerRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await api.get(`/donations/tasks/${taskId}/volunteer-recommendations`);
        setRecommendations(response.data.recommendations || []);
      } catch (err) {
        console.error('Failed to fetch volunteer recommendations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, [taskId]);

  if (loading) {
    return <div className="text-gray-500 text-sm py-4">Calculating Smart Fleet Match...</div>;
  }

  if (recommendations.length === 0) {
    return <div className="text-gray-500 text-sm py-4">No volunteers currently available nearby.</div>;
  }

  const bestMatch = recommendations[0];

  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-900 flex items-center">
        <span className="mr-2">🚚</span> Smart Volunteer Match
      </h3>

      <Card className="border-forest/40 bg-forest/5 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 bg-forest text-white px-3 py-1 text-xs font-bold rounded-bl-lg flex items-center">
          <span className="mr-1">🥇</span> BEST MATCH
        </div>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <h4 className="text-xl font-bold text-gray-900">{bestMatch.volunteerName}</h4>
              <div className="flex items-center gap-3 mt-1">
                <Badge variant="success" className="text-sm px-2 py-0.5">{bestMatch.matchScore}% Match</Badge>
                <span className="text-gray-500 text-sm font-medium flex items-center">
                  📍 {bestMatch.distanceKm} km from pickup
                </span>
              </div>

              <div className="mt-4">
                <div className="text-xs text-gray-500 bg-white p-2 rounded border border-gray-100 flex gap-4">
                  <div>
                    <span className="font-bold text-gray-700 block">Est. Route Length</span>
                    {bestMatch.totalRouteKm} km
                  </div>
                  <div>
                    <span className="font-bold text-gray-700 block">Status</span>
                    Available Now
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
