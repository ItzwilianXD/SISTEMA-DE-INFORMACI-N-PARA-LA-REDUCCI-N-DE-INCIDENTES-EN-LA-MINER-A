import React, { useState } from 'react';
import { Incident } from '../lib/supabase';
import { AlertTriangle, Calendar, MapPin, FileText, Plus } from 'lucide-react';
import NewIncidentForm from './NewIncidentForm';

interface Props {
  incidents: Incident[];
  onRefresh: () => void;
}

export default function IncidentList({ incidents, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');

  const filteredIncidents = filterType === 'all'
    ? incidents
    : incidents.filter(i => i.type === filterType);

  const typeLabels: Record<string, string> = {
    accident: 'Accidente',
    incident: 'Incidente',
    near_miss: 'Cuasi Accidente',
    unsafe_act: 'Acto Subestándar',
    unsafe_condition: 'Condición Subestándar'
  };

  const severityColors: Record<string, string> = {
    minor: 'bg-yellow-600',
    moderate: 'bg-orange-600',
    severe: 'bg-red-600',
    fatal: 'bg-red-900'
  };

  const severityLabels: Record<string, string> = {
    minor: 'Leve',
    moderate: 'Moderado',
    severe: 'Severo',
    fatal: 'Fatal'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Registro de Incidentes</h2>
          <p className="text-slate-400">Gestión completa de eventos de seguridad</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Reportar Incidente
        </button>
      </div>

      <div className="bg-slate-800 rounded-xl p-4 mb-6 border border-slate-700">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Todos ({incidents.length})
          </button>
          {Object.entries(typeLabels).map(([type, label]) => {
            const count = incidents.filter(i => i.type === type).length;
            return (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterType === type
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {filteredIncidents.length === 0 ? (
          <div className="bg-slate-800 rounded-xl p-12 border border-slate-700 text-center">
            <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No hay incidentes registrados en esta categoría</p>
          </div>
        ) : (
          filteredIncidents.map((incident) => (
            <div
              key={incident.id}
              className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`p-3 rounded-lg ${severityColors[incident.severity]}`}>
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-white">
                        {typeLabels[incident.type]}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${severityColors[incident.severity]}`}>
                        {severityLabels[incident.severity]}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        incident.status === 'closed'
                          ? 'bg-green-600 text-white'
                          : incident.status === 'investigating'
                          ? 'bg-blue-600 text-white'
                          : 'bg-yellow-600 text-white'
                      }`}>
                        {incident.status === 'closed' ? 'Cerrado' : incident.status === 'investigating' ? 'Investigando' : 'Abierto'}
                      </span>
                    </div>
                    <p className="text-slate-300 mb-3">{incident.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(incident.date).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {incident.area}
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        {incident.process} - {incident.task}
                      </div>
                    </div>
                    {incident.agent && (
                      <div className="mt-3 text-sm">
                        <span className="text-slate-500">Agente causal: </span>
                        <span className="text-slate-300">{incident.agent}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <NewIncidentForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
