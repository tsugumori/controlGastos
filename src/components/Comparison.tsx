import { useApp } from '../contexts/AppContext';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export const Comparison: React.FC = () => {
  const { appData, getMonthComparison } = useApp();

  const isConsolidated = appData.activeProfileId === 'consolidated';

  if (isConsolidated) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Comparación Mensual</h3>
        <div className="text-sm text-gray-500 text-center py-8">
          La comparación mensual no está disponible en la vista consolidada.
          Cambia a un perfil específico para ver la comparación.
        </div>
      </div>
    );
  }

  const comparison = getMonthComparison(appData.activePeriod);

  if (!comparison) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Comparación Mensual</h3>
        <div className="text-sm text-gray-500 text-center py-8">
          No hay datos del mes anterior para comparar
        </div>
      </div>
    );
  }

  const { current, previous, percentageChange, expenseDifferences } = comparison;

  // Ordenar por mayor cambio absoluto
  const sortedDifferences = Object.entries(expenseDifferences)
    .sort((a, b) => Math.abs(b[1].change) - Math.abs(a[1].change))
    .slice(0, 10); // Mostrar solo top 10

  const getChangeIcon = (change: number) => {
    if (change > 5) return <TrendingUp className="w-4 h-4 text-red-600" />;
    if (change < -5) return <TrendingDown className="w-4 h-4 text-green-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 5) return 'text-red-600';
    if (change < -5) return 'text-green-600';
    return 'text-gray-600';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900">Comparación Mensual</h3>
        <div className="text-xs text-gray-500 mt-1">
          {MONTHS[current.period.month - 1]} {current.period.year} vs{' '}
          {MONTHS[previous.period.month - 1]} {previous.period.year}
        </div>
      </div>

      {/* Resumen general */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-gray-600 mb-1">Mes Anterior</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatCurrency(previous.totalExpenses)}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Mes Actual</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatCurrency(current.totalExpenses)}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Cambio</div>
            <div className={`text-lg font-semibold flex items-center ${
              percentageChange > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {percentageChange > 0 ? '+' : ''}
              {percentageChange.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Detalles por gasto */}
      <div className="divide-y divide-gray-200">
        {sortedDifferences.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">
            No hay gastos para comparar
          </div>
        ) : (
          sortedDifferences.map(([name, data]) => (
            <div key={name} className="px-6 py-3 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">{name}</div>
                  <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                    <span>Anterior: {formatCurrency(data.previous)}</span>
                    <span>→</span>
                    <span>Actual: {formatCurrency(data.current)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {getChangeIcon(data.change)}
                  <span className={`text-sm font-semibold ${getChangeColor(data.change)}`}>
                    {data.change > 0 ? '+' : ''}
                    {data.change.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
