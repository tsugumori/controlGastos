import { useApp } from '../contexts/AppContext';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ExpenseCategoryLabels, PaymentMethodLabels } from '../types';

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  '#14b8a6', '#f43f5e', '#a855f7',
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const Charts: React.FC = () => {
  const { appData, getMonthSummary, getConsolidatedSummary } = useApp();

  const isConsolidated = appData.activeProfileId === 'consolidated';
  const summary = isConsolidated
    ? getConsolidatedSummary(appData.activePeriod)
    : getMonthSummary(appData.activePeriod);

  // Datos para gráfico de ingresos vs gastos
  const incomeVsExpenseData = [
    {
      name: 'Finanzas',
      Ingresos: summary.totalIncome,
      'Gastos Fijos': summary.fixedExpenses,
      'Gastos Variables': summary.variableExpenses,
    },
  ];

  // Datos para gráfico por categoría
  const categoryData = Object.entries(summary.expensesByCategory)
    .filter(([_, amount]) => amount > 0)
    .map(([category, amount]) => ({
      name: ExpenseCategoryLabels[category as keyof typeof ExpenseCategoryLabels],
      value: amount,
    }))
    .sort((a, b) => b.value - a.value);

  // Datos para gráfico por método de pago
  const paymentMethodData = Object.entries(summary.expensesByPaymentMethod)
    .filter(([_, amount]) => amount > 0)
    .map(([method, amount]) => ({
      name: PaymentMethodLabels[method as keyof typeof PaymentMethodLabels],
      value: amount,
    }))
    .sort((a, b) => b.value - a.value);

  if (summary.totalExpenses === 0 && summary.totalIncome === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="text-sm text-gray-500 text-center py-8">
          No hay datos para mostrar. Agrega ingresos y gastos para ver los gráficos.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Gráfico de Ingresos vs Gastos */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Ingresos vs Gastos</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={incomeVsExpenseData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
            <Tooltip formatter={(value: number) => formatCurrency(value)} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="Ingresos" fill="#10b981" />
            <Bar dataKey="Gastos Fijos" fill="#3b82f6" />
            <Bar dataKey="Gastos Variables" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Gráfico por Categoría */}
        {categoryData.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Gastos por Categoría</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => `${props.name} (${(props.percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Gráfico por Método de Pago */}
        {paymentMethodData.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Gastos por Método de Pago</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => `${props.name} (${(props.percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentMethodData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
