import { useState } from 'react';
import { AppProvider } from './contexts/AppContext';
import { Header } from './components/Header';
import { Summary } from './components/Summary';
import { ExpenseList } from './components/ExpenseList';
import { IncomeList } from './components/IncomeList';
import { Charts } from './components/Charts';
import { Comparison } from './components/Comparison';
import { ExpenseForm } from './components/ExpenseForm';
import { IncomeForm } from './components/IncomeForm';
import { Plus } from 'lucide-react';

function App() {
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'comparison'>('overview');

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Resumen principal */}
          <div className="mb-6">
            <Summary />
          </div>

          {/* Acciones rápidas */}
          <div className="flex space-x-2 mb-6">
            <button
              onClick={() => setShowExpenseForm(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Gasto
            </button>
            <button
              onClick={() => setShowIncomeForm(true)}
              className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Ingreso
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Vista General
              </button>
              <button
                onClick={() => setActiveTab('comparison')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'comparison'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Comparación Mensual
              </button>
            </nav>
          </div>

          {/* Contenido según tab */}
          {activeTab === 'overview' ? (
            <div className="space-y-6">
              {/* Gráficos */}
              <Charts />

              {/* Listas */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ExpenseList />
                <IncomeList />
              </div>
            </div>
          ) : (
            <Comparison />
          )}
        </main>

        {/* Modales */}
        {showExpenseForm && <ExpenseForm onClose={() => setShowExpenseForm(false)} />}
        {showIncomeForm && <IncomeForm onClose={() => setShowIncomeForm(false)} />}
      </div>
    </AppProvider>
  );
}

export default App;
