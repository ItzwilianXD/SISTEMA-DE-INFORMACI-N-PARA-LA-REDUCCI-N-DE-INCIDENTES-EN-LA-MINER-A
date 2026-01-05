import React from 'react';
import { Hazard } from '../../lib/supabase';
import { AlertTriangle } from 'lucide-react';

interface Props {
  hazards: Hazard[];
}

export default function HazardDistribution({ hazards }: Props) {
  const riskLevels = [
    { level: 'critical', label: 'Crítico', color: 'from-red-600 to-red-700', textColor: 'text-red-300' },
    { level: 'high', label: 'Alto', color: 'from-orange-600 to-orange-700', textColor: 'text-orange-300' },
    { level: 'medium', label: 'Medio', color: 'from-yellow-600 to-yellow-700', textColor: 'text-yellow-300' },
    { level: 'low', label: 'Bajo', color: 'from-green-600 to-green-700', textColor: 'text-green-300' },
  ];

  const distribution = riskLevels.map(({ level, label, color, textColor }) => {
    const count = hazards.filter(h => h.risk_level === level && h.status !== 'controlled').length;
    return { level, label, color, textColor, count };
  });

  const total = distribution.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Distribución de Peligros</h2>
        <AlertTriangle className="w-5 h-5 text-amber-500" />
      </div>

      <div className="space-y-4">
        {distribution.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${item.textColor}`}>{item.label}</span>
              <span className="text-sm font-semibold text-white">{item.count}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${item.color} transition-all duration-500 rounded-full`}
                style={{ width: total > 0 ? `${(item.count / total) * 100}%` : '0%' }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Total de Peligros Abiertos</span>
          <span className="text-2xl font-bold text-white">{total}</span>
        </div>
      </div>

      <div className="mt-4 p-4 bg-slate-700/50 rounded-lg">
        <p className="text-xs text-slate-400 leading-relaxed">
          Los peligros críticos y altos requieren atención inmediata. Se recomienda implementar controles de ingeniería o administrativos.
        </p>
      </div>
    </div>
  );
}
