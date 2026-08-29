import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';

interface Recommendation {
  ngoId: number;
  ngoName: string;
  distanceKm: number;
  matchScore: number;
  riskLevel: string;
  reasons: string[];
}

interface SmartNgoRecommendationsProps {
  donationId: number;
}

export const SmartNgoRecommendations = ({ donationId }: SmartNgoRecommendationsProps) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await api.get(`/donations/${donationId}/matches`);
        setRecommendations(response.data || []);
      } catch (err) {
        console.error('Failed to fetch NGO recommendations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, [donationId]);

  if (loading) {
    return <div className="text-gray-500 text-sm py-4">Calculating Smart Matches...</div>;
  }

  if (recommendations.length === 0) {
    return (
      <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl text-center">
        <h3 className="text-sm font-bold text-gray-700 flex justify-center items-center gap-2">
          <span>🤖</span> AI Distance Scanner Active
        </h3>
        <p className="text-xs text-gray-500 mt-1">Currently scanning for nearby NGOs... No verified NGOs found in your area yet.</p>
      </div>
    );
  }

  const bestMatch = recommendations[0];
  const alternatives = recommendations.slice(1);

  return (
    <div className="mt-8 space-y-6">
      <h3 className="text-xl font-bold text-gray-900 flex items-center">
        <span className="mr-2">🤖</span> Smart NGO Recommendations
      </h3>

      {/* Best Match Card */}
      <Card className="border-forest/40 bg-forest/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-forest text-white px-3 py-1 text-xs font-bold rounded-bl-lg flex items-center">
          <span className="mr-1">🥇</span> BEST MATCH
        </div>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <h4 className="text-2xl font-bold text-gray-900">{bestMatch.ngoName}</h4>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant="success" className="text-lg px-3 py-1">{bestMatch.matchScore}% Match</Badge>
                <span className="text-gray-500 text-sm font-medium flex items-center">
                  📍 {bestMatch.distanceKm} km away
                </span>
                {bestMatch.riskLevel && (
                  <Badge variant={bestMatch.riskLevel === 'LOW' ? 'success' : bestMatch.riskLevel === 'MEDIUM' ? 'warning' : 'danger'} className="text-sm px-2 py-0.5 ml-2 uppercase">
                    {bestMatch.riskLevel} RISK ZONE
                  </Badge>
                )}
              </div>

              <div className="mt-6">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Why this match?</p>
                <ul className="space-y-2">
                  {bestMatch.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start text-sm text-gray-700">
                      <span className="text-forest mr-2">✓</span> {reason}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex items-center">
              {/* Future Action: Directly assign/notify this NGO */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Other Recommended NGOs</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {alternatives.map((alt, idx) => (
              <Card key={idx} className="bg-gray-50 border-gray-200">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-gray-400">#{idx + 2}</span>
                      <h5 className="font-bold text-gray-900 mt-1">{alt.ngoName}</h5>
                      <p className="text-xs text-gray-500 mt-1">📍 {alt.distanceKm} km away</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="warning">{alt.matchScore}% Match</Badge>
                      {alt.riskLevel && (
                        <Badge variant={alt.riskLevel === 'LOW' ? 'success' : alt.riskLevel === 'MEDIUM' ? 'warning' : 'danger'} className="text-[10px] uppercase">
                          {alt.riskLevel} RISK
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
