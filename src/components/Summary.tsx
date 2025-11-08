import { useApp } from '../contexts/AppContext';
import { TrendingUp, TrendingDown } from 'lucide-react';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const Summary: React.FC = () => {
  const { appData, getMonthSummary, getMonthComparison, getConsolidatedSummary } = useApp();

  const isConsolidated = appData.activeProfileId === 'consolidated';
  const summary = isConsolidated
    ? getConsolidatedSummary(appData.activePeriod)
    : getMonthSummary(appData.activePeriod);

  const comparison = !isConsolidated ? getMonthComparison(appData.activePeriod) : null;

  const balanceColor = summary.balance >= 0 ? 'text-green-600' : 'text-red-600';
  const changeColor = comparison && comparison.percentageChange > 0 ? 'text-red-600' : 'text-green-600';

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Ingresos */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-1">Ingresos</div>
        <div className="text-2xl font-semibold text-gray-900">
          {formatCurrency(summary.totalIncome)}
        </div>
      </div>

      {/* Gastos */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-1">
          <div className="text-sm text-gray-600">Gastos</div>
          {comparison && (
            <div className={`text-xs font-medium flex items-center ${changeColor}`}>
              {comparison.percentageChange > 0 ? (
                <TrendingUp className="w-3 h-3 mr-1" />
              ) : (
                <TrendingDown className="w-3 h-3 mr-1" />
              )}
              {Math.abs(comparison.percentageChange).toFixed(1)}%
            </div>
          )}
        </div>
        <div className="text-2xl font-semibold text-gray-900">
          {formatCurrency(summary.totalExpenses)}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Fijo: {formatCurrency(summary.fixedExpenses)} | Variable: {formatCurrency(summary.variableExpenses)}
        </div>
      </div>

      {/* Balance */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-1">Disponible</div>
        <div className={`text-2xl font-semibold ${balanceColor}`}>
          {formatCurrency(summary.balance)}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {summary.totalIncome > 0
            ? `${((summary.balance / summary.totalIncome) * 100).toFixed(1)}% de ingresos`
            : 'Sin ingresos'
          }
        </div>
      </div>

      {/* Débitos Automáticos */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-1">Débitos Automáticos</div>
        <div className="text-2xl font-semibold text-gray-900">
          {formatCurrency(summary.automaticDebits)}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {summary.totalExpenses > 0
            ? `${((summary.automaticDebits / summary.totalExpenses) * 100).toFixed(1)}% de gastos`
            : 'Sin gastos'
          }
        </div>
      </div>
    </div>
  );
};
