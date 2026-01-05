import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Incident, Hazard, Control } from '../lib/supabase';
import {
  LogOut, Shield, AlertTriangle, CheckCircle, Clock,
  TrendingDown, Users, FileText, BarChart3, Activity
} from 'lucide-react';
import IncidentChart from './charts/IncidentChart';
import HazardDistribution from './charts/HazardDistribution';
import ControlStatus from './charts/ControlStatus';
import IncidentList from './IncidentList';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [hazards, setHazards] = useState<Hazard[]>([]);
  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'dashboard' | 'incidents'>('dashboard');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [incidentsData, hazardsData, controlsData] = await Promise.all([
        supabase.from('incidents').select('*').order('date', { ascending: false }),
        supabase.from('hazards').select('*').order('created_at', { ascending: false }),
        supabase.from('controls').select('*').order('due_date', { ascending: true })
      ]);

      if (incidentsData.data) setIncidents(incidentsData.data);
      if (hazardsData.data) setHazards(hazardsData.data);
      if (controlsData.data) setControls(controlsData.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  const stats = {
    totalIncidents: incidents.filter(i => i.type === 'accident' || i.type === 'incident').length,
    nearMisses: incidents.filter(i => i.type === 'near_miss').length,
    openHazards: hazards.filter(h => h.status !== 'controlled').length,
    pendingControls: controls.filter(c => c.status === 'pending').length,
  };

  const criticalHazards = hazards.filter(h => h.risk_level === 'critical' && h.status !== 'controlled');
  const overdueControls = controls.filter(c =>
    c.status !== 'completed' && new Date(c.due_date) < new Date()
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-amber-500 text-xl">Cargando datos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-amber-500" />
              <div>
                <h1 className="text-2xl font-bold text-white">Sistema de Seguridad Minera</h1>
                <p className="text-sm text-slate-400">Gestión de Seguridad Ocupacional</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-white font-medium">{profile?.full_name}</p>
                <p className="text-sm text-slate-400 capitalize">{profile?.role?.replace('_', ' ')} - {profile?.area}</p>
              </div>
              <button
                onClick={signOut}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-slate-800/50 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeView === 'dashboard'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4 inline mr-2" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveView('incidents')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeView === 'incidents'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Incidentes
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Incidentes Totales"
                value={stats.totalIncidents}
                icon={AlertTriangle}
                color="red"
                trend="down"
                trendValue="12%"
              />
              <StatCard
                title="Cuasi Accidentes"
                value={stats.nearMisses}
                icon={Activity}
                color="yellow"
                trend="up"
                trendValue="8%"
              />
              <StatCard
                title="Peligros Abiertos"
                value={stats.openHazards}
                icon={Shield}
                color="orange"
              />
              <StatCard
                title="Controles Pendientes"
                value={stats.pendingControls}
                icon={Clock}
                color="blue"
              />
            </div>

            {(criticalHazards.length > 0 || overdueControls.length > 0) && (
              <div className="mb-8 space-y-4">
                {criticalHazards.length > 0 && (
                  <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-red-300 mb-1">
                          Peligros Críticos Detectados
                        </h3>
                        <p className="text-sm text-red-200">
                          Hay {criticalHazards.length} peligro(s) crítico(s) que requieren atención inmediata
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {overdueControls.length > 0 && (
                  <div className="bg-orange-900/20 border border-orange-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-orange-300 mb-1">
                          Controles Vencidos
                        </h3>
                        <p className="text-sm text-orange-200">
                          {overdueControls.length} control(es) ha(n) pasado su fecha de vencimiento
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <IncidentChart incidents={incidents} />
              <HazardDistribution hazards={hazards} />
            </div>

            <div className="mb-8">
              <ControlStatus controls={controls} />
            </div>
          </>
        ) : (
          <IncidentList incidents={incidents} onRefresh={loadData} />
        )}
      </main>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'red' | 'yellow' | 'orange' | 'blue' | 'green';
  trend?: 'up' | 'down';
  trendValue?: string;
}

function StatCard({ title, value, icon: Icon, color, trend, trendValue }: StatCardProps) {
  const colorClasses = {
    red: 'from-red-600 to-red-700',
    yellow: 'from-yellow-600 to-yellow-700',
    orange: 'from-orange-600 to-orange-700',
    blue: 'from-blue-600 to-blue-700',
    green: 'from-green-600 to-green-700',
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && trendValue && (
          <div className={`flex items-center gap-1 text-sm ${
            trend === 'down' ? 'text-green-400' : 'text-yellow-400'
          }`}>
            <TrendingDown className={`w-4 h-4 ${trend === 'up' ? 'rotate-180' : ''}`} />
            {trendValue}
          </div>
        )}
      </div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
