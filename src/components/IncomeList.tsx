import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import type { Income } from '../types';
import { IncomeCategoryLabels } from '../types';
import { Edit2, Trash2 } from 'lucide-react';
import { IncomeForm } from './IncomeForm';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const IncomeList: React.FC = () => {
  const { currentMonthData, deleteIncome, appData } = useApp();
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);

  const isConsolidated = appData.activeProfileId === 'consolidated';

  if (isConsolidated) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Ingresos del Mes</h3>
        <div className="text-sm text-gray-500 text-center py-8">
          En vista consolidada no se pueden editar ingresos individuales.
          Cambia a un perfil específico para gestionar ingresos.
        </div>
      </div>
    );
  }

  const incomes = currentMonthData?.incomes || [];

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este ingreso?')) {
      deleteIncome(id);
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900">
            Ingresos del Mes ({incomes.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {incomes.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No hay ingresos registrados
            </div>
          ) : (
            incomes.map(income => (
              <div key={income.id} className="px-6 py-3 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900">{income.name}</div>
                    <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500">
                      <span>{IncomeCategoryLabels[income.category]}</span>
                      {income.notes && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-xs">{income.notes}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 ml-4">
                    <span className="text-sm font-semibold text-green-600">
                      {formatCurrency(income.amount)}
                    </span>
                    <button
                      onClick={() => setEditingIncome(income)}
                      className="text-gray-400 hover:text-blue-600"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(income.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {editingIncome && (
        <IncomeForm
          income={editingIncome}
          onClose={() => setEditingIncome(null)}
        />
      )}
    </>
  );
};
