import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export const Header: React.FC = () => {
  const { appData, switchProfile, createProfile, setActivePeriod } = useApp();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileType, setNewProfileType] = useState<'personal' | 'spouse'>('personal');

  const handlePreviousMonth = () => {
    const { month, year } = appData.activePeriod;
    if (month === 1) {
      setActivePeriod({ month: 12, year: year - 1 });
    } else {
      setActivePeriod({ month: month - 1, year });
    }
  };

  const handleNextMonth = () => {
    const { month, year } = appData.activePeriod;
    if (month === 12) {
      setActivePeriod({ month: 1, year: year + 1 });
    } else {
      setActivePeriod({ month: month + 1, year });
    }
  };

  const handleCreateProfile = () => {
    if (newProfileName.trim()) {
      createProfile(newProfileName.trim(), newProfileType);
      setNewProfileName('');
      setShowProfileModal(false);
    }
  };

  const personalProfiles = appData.profiles.filter(p => p.type !== 'consolidated');

  return (
    <>
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Título */}
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Control de Gastos</h1>
            </div>

            {/* Selector de periodo */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handlePreviousMonth}
                className="p-1 hover:bg-gray-100 rounded"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="text-sm font-medium text-gray-900 min-w-[140px] text-center">
                {MONTHS[appData.activePeriod.month - 1]} {appData.activePeriod.year}
              </div>
              <button
                onClick={handleNextMonth}
                className="p-1 hover:bg-gray-100 rounded"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Selector de perfil */}
            <div className="flex items-center space-x-2">
              <select
                value={appData.activeProfileId}
                onChange={(e) => switchProfile(e.target.value)}
                className="text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {personalProfiles.map(profile => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name}
                  </option>
                ))}
                <option value="consolidated">Vista Consolidada</option>
              </select>
              <button
                onClick={() => setShowProfileModal(true)}
                className="p-1.5 hover:bg-gray-100 rounded"
                title="Nuevo perfil"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Modal para crear perfil */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-lg font-semibold mb-4">Nuevo Perfil</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Mi perfil"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo
                </label>
                <select
                  value={newProfileType}
                  onChange={(e) => setNewProfileType(e.target.value as 'personal' | 'spouse')}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="personal">Personal</option>
                  <option value="spouse">Esposa/o</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setNewProfileName('');
                }}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateProfile}
                disabled={!newProfileName.trim()}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
