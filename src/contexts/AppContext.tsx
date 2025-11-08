import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type {
  AppData,
  Profile,
  Expense,
  Income,
  Period,
  MonthData,
  MonthSummary,
  MonthComparison,
  ExpenseCategory,
  PaymentMethod,
} from '../types';

interface AppContextType {
  // Estado
  appData: AppData;
  activeProfile: Profile | null;
  currentMonthData: MonthData | null;

  // Acciones de perfil
  createProfile: (name: string, type: 'personal' | 'spouse') => void;
  switchProfile: (profileId: string) => void;
  deleteProfile: (profileId: string) => void;

  // Acciones de periodo
  setActivePeriod: (period: Period) => void;

  // Acciones de gastos
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  // Acciones de ingresos
  addIncome: (income: Omit<Income, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateIncome: (id: string, income: Partial<Income>) => void;
  deleteIncome: (id: string) => void;

  // Funciones de análisis
  getMonthSummary: (period: Period, profileId?: string) => MonthSummary;
  getMonthComparison: (currentPeriod: Period, profileId?: string) => MonthComparison | null;
  getConsolidatedSummary: (period: Period) => MonthSummary;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'controlGastos_data';

// Función para generar ID único
const generateId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Función para obtener periodo anterior
const getPreviousPeriod = (period: Period): Period => {
  if (period.month === 1) {
    return { month: 12, year: period.year - 1 };
  }
  return { month: period.month - 1, year: period.year };
};

// Función para comparar periodos
const periodsEqual = (p1: Period, p2: Period): boolean => {
  return p1.month === p2.month && p1.year === p2.year;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const now = new Date();
  const initialPeriod: Period = {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };

  const [appData, setAppData] = useState<AppData>(() => {
    // Intentar cargar datos guardados
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Si hay error, usar datos por defecto
      }
    }

    // Datos por defecto
    const defaultProfile: Profile = {
      id: generateId(),
      name: 'Mi Perfil',
      type: 'personal',
      months: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      profiles: [defaultProfile],
      activeProfileId: defaultProfile.id,
      activePeriod: initialPeriod,
    };
  });

  // Guardar en localStorage cada vez que cambian los datos
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  }, [appData]);

  // Obtener perfil activo
  const activeProfile = appData.profiles.find(p => p.id === appData.activeProfileId) || null;

  // Obtener datos del mes actual
  const currentMonthData = activeProfile?.months.find(m =>
    periodsEqual(m.period, appData.activePeriod)
  ) || null;

  // Crear perfil
  const createProfile = (name: string, type: 'personal' | 'spouse') => {
    const newProfile: Profile = {
      id: generateId(),
      name,
      type,
      months: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAppData(prev => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
    }));
  };

  // Cambiar perfil activo
  const switchProfile = (profileId: string) => {
    setAppData(prev => ({
      ...prev,
      activeProfileId: profileId,
    }));
  };

  // Eliminar perfil
  const deleteProfile = (profileId: string) => {
    setAppData(prev => {
      const newProfiles = prev.profiles.filter(p => p.id !== profileId);
      return {
        ...prev,
        profiles: newProfiles,
        activeProfileId: prev.activeProfileId === profileId
          ? (newProfiles[0]?.id || '')
          : prev.activeProfileId,
      };
    });
  };

  // Cambiar periodo activo
  const setActivePeriod = (period: Period) => {
    setAppData(prev => ({
      ...prev,
      activePeriod: period,
    }));
  };

  // Agregar gasto
  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!activeProfile) return;

    const newExpense: Expense = {
      ...expense,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        const monthIndex = profile.months.findIndex(m =>
          periodsEqual(m.period, prev.activePeriod)
        );

        if (monthIndex >= 0) {
          // El mes ya existe, agregar gasto
          const updatedMonths = [...profile.months];
          updatedMonths[monthIndex] = {
            ...updatedMonths[monthIndex],
            expenses: [...updatedMonths[monthIndex].expenses, newExpense],
          };

          return {
            ...profile,
            months: updatedMonths,
            updatedAt: new Date().toISOString(),
          };
        } else {
          // Crear nuevo mes
          const newMonth: MonthData = {
            period: prev.activePeriod,
            expenses: [newExpense],
            incomes: [],
          };

          return {
            ...profile,
            months: [...profile.months, newMonth],
            updatedAt: new Date().toISOString(),
          };
        }
      }),
    }));
  };

  // Actualizar gasto
  const updateExpense = (id: string, updates: Partial<Expense>) => {
    if (!activeProfile) return;

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        return {
          ...profile,
          months: profile.months.map(month => {
            if (!periodsEqual(month.period, prev.activePeriod)) return month;

            return {
              ...month,
              expenses: month.expenses.map(expense =>
                expense.id === id
                  ? { ...expense, ...updates, updatedAt: new Date().toISOString() }
                  : expense
              ),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  // Eliminar gasto
  const deleteExpense = (id: string) => {
    if (!activeProfile) return;

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        return {
          ...profile,
          months: profile.months.map(month => {
            if (!periodsEqual(month.period, prev.activePeriod)) return month;

            return {
              ...month,
              expenses: month.expenses.filter(expense => expense.id !== id),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  // Agregar ingreso
  const addIncome = (income: Omit<Income, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!activeProfile) return;

    const newIncome: Income = {
      ...income,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        const monthIndex = profile.months.findIndex(m =>
          periodsEqual(m.period, prev.activePeriod)
        );

        if (monthIndex >= 0) {
          const updatedMonths = [...profile.months];
          updatedMonths[monthIndex] = {
            ...updatedMonths[monthIndex],
            incomes: [...updatedMonths[monthIndex].incomes, newIncome],
          };

          return {
            ...profile,
            months: updatedMonths,
            updatedAt: new Date().toISOString(),
          };
        } else {
          const newMonth: MonthData = {
            period: prev.activePeriod,
            expenses: [],
            incomes: [newIncome],
          };

          return {
            ...profile,
            months: [...profile.months, newMonth],
            updatedAt: new Date().toISOString(),
          };
        }
      }),
    }));
  };

  // Actualizar ingreso
  const updateIncome = (id: string, updates: Partial<Income>) => {
    if (!activeProfile) return;

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        return {
          ...profile,
          months: profile.months.map(month => {
            if (!periodsEqual(month.period, prev.activePeriod)) return month;

            return {
              ...month,
              incomes: month.incomes.map(income =>
                income.id === id
                  ? { ...income, ...updates, updatedAt: new Date().toISOString() }
                  : income
              ),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  // Eliminar ingreso
  const deleteIncome = (id: string) => {
    if (!activeProfile) return;

    setAppData(prev => ({
      ...prev,
      profiles: prev.profiles.map(profile => {
        if (profile.id !== prev.activeProfileId) return profile;

        return {
          ...profile,
          months: profile.months.map(month => {
            if (!periodsEqual(month.period, prev.activePeriod)) return month;

            return {
              ...month,
              incomes: month.incomes.filter(income => income.id !== id),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  // Obtener resumen de un mes
  const getMonthSummary = (period: Period, profileId?: string): MonthSummary => {
    const targetProfile = profileId
      ? appData.profiles.find(p => p.id === profileId)
      : activeProfile;

    const monthData = targetProfile?.months.find(m => periodsEqual(m.period, period));

    if (!monthData) {
      return {
        period,
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        expensesByCategory: {} as Record<ExpenseCategory, number>,
        expensesByPaymentMethod: {} as Record<PaymentMethod, number>,
        fixedExpenses: 0,
        variableExpenses: 0,
        automaticDebits: 0,
      };
    }

    const totalIncome = monthData.incomes.reduce((sum, inc) => sum + inc.amount, 0);
    const totalExpenses = monthData.expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const expensesByCategory = monthData.expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<ExpenseCategory, number>);

    const expensesByPaymentMethod = monthData.expenses.reduce((acc, exp) => {
      acc[exp.paymentMethod] = (acc[exp.paymentMethod] || 0) + exp.amount;
      return acc;
    }, {} as Record<PaymentMethod, number>);

    const fixedExpenses = monthData.expenses
      .filter(exp => exp.type === 'fixed')
      .reduce((sum, exp) => sum + exp.amount, 0);

    const variableExpenses = monthData.expenses
      .filter(exp => exp.type === 'variable')
      .reduce((sum, exp) => sum + exp.amount, 0);

    const automaticDebits = monthData.expenses
      .filter(exp => exp.isAutomaticDebit)
      .reduce((sum, exp) => sum + exp.amount, 0);

    return {
      period,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      expensesByCategory,
      expensesByPaymentMethod,
      fixedExpenses,
      variableExpenses,
      automaticDebits,
    };
  };

  // Obtener comparación entre meses
  const getMonthComparison = (currentPeriod: Period, profileId?: string): MonthComparison | null => {
    const previousPeriod = getPreviousPeriod(currentPeriod);
    const current = getMonthSummary(currentPeriod, profileId);
    const previous = getMonthSummary(previousPeriod, profileId);

    if (previous.totalExpenses === 0) {
      return null; // No hay datos del mes anterior
    }

    const percentageChange = ((current.totalExpenses - previous.totalExpenses) / previous.totalExpenses) * 100;

    // Comparar gastos por categoría
    const targetProfile = profileId
      ? appData.profiles.find(p => p.id === profileId)
      : activeProfile;

    const currentMonth = targetProfile?.months.find(m => periodsEqual(m.period, currentPeriod));
    const previousMonth = targetProfile?.months.find(m => periodsEqual(m.period, previousPeriod));

    const expenseDifferences: Record<string, { current: number; previous: number; change: number }> = {};

    // Crear un set de todos los nombres de gastos únicos
    const allExpenseNames = new Set<string>();
    currentMonth?.expenses.forEach(exp => allExpenseNames.add(exp.name));
    previousMonth?.expenses.forEach(exp => allExpenseNames.add(exp.name));

    allExpenseNames.forEach(name => {
      const currentAmount = currentMonth?.expenses
        .filter(exp => exp.name === name)
        .reduce((sum, exp) => sum + exp.amount, 0) || 0;

      const previousAmount = previousMonth?.expenses
        .filter(exp => exp.name === name)
        .reduce((sum, exp) => sum + exp.amount, 0) || 0;

      if (currentAmount > 0 || previousAmount > 0) {
        const change = previousAmount > 0
          ? ((currentAmount - previousAmount) / previousAmount) * 100
          : 100;

        expenseDifferences[name] = {
          current: currentAmount,
          previous: previousAmount,
          change,
        };
      }
    });

    return {
      current,
      previous,
      percentageChange,
      expenseDifferences,
    };
  };

  // Obtener resumen consolidado (todos los perfiles personales)
  const getConsolidatedSummary = (period: Period): MonthSummary => {
    const personalProfiles = appData.profiles.filter(p => p.type === 'personal' || p.type === 'spouse');

    const allExpenses: Expense[] = [];
    const allIncomes: Income[] = [];

    personalProfiles.forEach(profile => {
      const monthData = profile.months.find(m => periodsEqual(m.period, period));
      if (monthData) {
        allExpenses.push(...monthData.expenses);
        allIncomes.push(...monthData.incomes);
      }
    });

    const totalIncome = allIncomes.reduce((sum, inc) => sum + inc.amount, 0);
    const totalExpenses = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const expensesByCategory = allExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<ExpenseCategory, number>);

    const expensesByPaymentMethod = allExpenses.reduce((acc, exp) => {
      acc[exp.paymentMethod] = (acc[exp.paymentMethod] || 0) + exp.amount;
      return acc;
    }, {} as Record<PaymentMethod, number>);

    const fixedExpenses = allExpenses
      .filter(exp => exp.type === 'fixed')
      .reduce((sum, exp) => sum + exp.amount, 0);

    const variableExpenses = allExpenses
      .filter(exp => exp.type === 'variable')
      .reduce((sum, exp) => sum + exp.amount, 0);

    const automaticDebits = allExpenses
      .filter(exp => exp.isAutomaticDebit)
      .reduce((sum, exp) => sum + exp.amount, 0);

    return {
      period,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      expensesByCategory,
      expensesByPaymentMethod,
      fixedExpenses,
      variableExpenses,
      automaticDebits,
    };
  };

  const value: AppContextType = {
    appData,
    activeProfile,
    currentMonthData,
    createProfile,
    switchProfile,
    deleteProfile,
    setActivePeriod,
    addExpense,
    updateExpense,
    deleteExpense,
    addIncome,
    updateIncome,
    deleteIncome,
    getMonthSummary,
    getMonthComparison,
    getConsolidatedSummary,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return context;
};
