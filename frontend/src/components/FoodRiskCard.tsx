import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardContent } from './ui/Card';

interface RiskAssessment {
  wasteRiskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reasons: string[];
  recommendedAction: string;
}

export const FoodRiskCard = ({ donationId }: { donationId: number }) => {
  const [risk, setRisk] = useState<RiskAssessment | null>(null);

  useEffect(() => {
    const fetchRisk = async () => {
      try {
        const response = await api.get(`/donations/${donationId}/risk-analysis`);
        setRisk(response.data);
      } catch (err) {
        console.error('Failed to fetch risk assessment', err);
      }
    };
    fetchRisk();
  }, [donationId]);

  if (!risk) return null;

  const getRiskColor = () => {
    switch(risk.riskLevel) {
      case 'CRITICAL': return 'bg-red-600';
      case 'HIGH': return 'bg-orange-500';
      case 'MEDIUM': return 'bg-yellow-400';
      default: return 'bg-green-500';
    }
  };

  const getRiskBg = () => {
    switch(risk.riskLevel) {
      case 'CRITICAL': return 'bg-red-50 border-red-200';
      case 'HIGH': return 'bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-green-50 border-green-200';
    }
  };

  return (
    <Card className={`border ${getRiskBg()} mt-4`}>
      <CardContent className="p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚠</span>
            <span className="font-bold text-gray-900 uppercase tracking-wide text-sm">Food Waste Risk</span>
          </div>
          <div className="text-right">
            <span className={`font-black ${
                risk.riskLevel === 'CRITICAL' ? 'text-red-700' :
                risk.riskLevel === 'HIGH' ? 'text-orange-700' :
                risk.riskLevel === 'MEDIUM' ? 'text-yellow-700' : 'text-green-700'
            }`}>{risk.riskLevel}</span>
            <span className="text-gray-500 text-sm ml-2">{risk.wasteRiskScore}/100</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4 overflow-hidden">
          <div className={`${getRiskColor()} h-2.5 rounded-full`} style={{ width: `${risk.wasteRiskScore}%` }}></div>
        </div>

        <ul className="text-sm space-y-1 text-gray-700 mb-3">
          {risk.reasons.map((r, i) => <li key={i}>{r}</li>)}
        </ul>

        {risk.riskLevel === 'CRITICAL' || risk.riskLevel === 'HIGH' ? (
          <button className={`w-full py-2 rounded font-bold text-white text-sm ${risk.riskLevel === 'CRITICAL' ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-500 hover:bg-orange-600'} transition-colors shadow-sm`}>
            {risk.recommendedAction}
          </button>
        ) : (
          <div className="text-xs font-bold text-gray-500 uppercase">{risk.recommendedAction}</div>
        )}
      </CardContent>
    </Card>
  );
};
