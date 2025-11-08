import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import type { Expense } from '../types';
import { ExpenseCategoryLabels, PaymentMethodLabels } from '../types';
import { Edit2, Trash2, CreditCard } from 'lucide-react';
import { ExpenseForm } from './ExpenseForm';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const ExpenseList: React.FC = () => {
  const { currentMonthData, deleteExpense, appData } = useApp();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filter, setFilter] = useState<'all' | 'fixed' | 'variable' | 'automatic'>('all');

  const isConsolidated = appData.activeProfileId === 'consolidated';

  if (isConsolidated) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Gastos del Mes</h3>
        <div className="text-sm text-gray-500 text-center py-8">
          En vista consolidada no se pueden editar gastos individuales.
          Cambia a un perfil específico para gestionar gastos.
        </div>
      </div>
    );
  }

  const expenses = currentMonthData?.expenses || [];

  const filteredExpenses = expenses.filter(expense => {
    if (filter === 'fixed') return expense.type === 'fixed';
    if (filter === 'variable') return expense.type === 'variable';
    if (filter === 'automatic') return expense.isAutomaticDebit;
    return true;
  });

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este gasto?')) {
      deleteExpense(id);
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">
              Gastos del Mes ({filteredExpenses.length})
            </h3>

            {/* Filtros */}
            <div className="flex space-x-1">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 text-xs rounded ${
                  filter === 'all'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('fixed')}
                className={`px-3 py-1 text-xs rounded ${
                  filter === 'fixed'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Fijos
              </button>
              <button
                onClick={() => setFilter('variable')}
                className={`px-3 py-1 text-xs rounded ${
                  filter === 'variable'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Variables
              </button>
              <button
                onClick={() => setFilter('automatic')}
                className={`px-3 py-1 text-xs rounded ${
                  filter === 'automatic'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Débitos Auto
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredExpenses.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No hay gastos en este filtro
            </div>
          ) : (
            filteredExpenses.map(expense => (
              <div key={expense.id} className="px-6 py-3 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900">{expense.name}</span>
                      {expense.isAutomaticDebit && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          <CreditCard className="w-3 h-3 mr-1" />
                          Auto
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500">
                      <span>{ExpenseCategoryLabels[expense.category]}</span>
                      <span>•</span>
                      <span>{PaymentMethodLabels[expense.paymentMethod]}</span>
                      {expense.notes && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-xs">{expense.notes}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 ml-4">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(expense.amount)}
                    </span>
                    <button
                      onClick={() => setEditingExpense(expense)}
                      className="text-gray-400 hover:text-blue-600"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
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

      {editingExpense && (
        <ExpenseForm
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
        />
      )}
    </>
  );
};
