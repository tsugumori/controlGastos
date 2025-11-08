// Enums y tipos básicos
export type ExpenseType = 'fixed' | 'variable';
export type PaymentMethod = 'automatic_debit' | 'credit_card' | 'debit_card' | 'cash' | 'transfer' | 'check';
export type ProfileType = 'personal' | 'spouse' | 'consolidated';

// Categorías de gastos
export type ExpenseCategory =
  | 'housing' // Vivienda (alquiler, hipoteca, mantenimiento)
  | 'utilities' // Servicios básicos (luz, agua, gas, internet)
  | 'entertainment' // Entretenimiento (Netflix, Spotify, HBO, cine)
  | 'transport' // Transporte (combustible, peajes, mantenimiento)
  | 'food' // Alimentación
  | 'health' // Salud (seguro médico, medicamentos)
  | 'education' // Educación (colegios, cursos)
  | 'taxes' // Impuestos
  | 'insurance' // Seguros
  | 'shopping' // Compras
  | 'travel' // Viáticos/Viajes
  | 'savings' // Ahorros
  | 'other'; // Otros

// Categorías de ingresos
export type IncomeCategory =
  | 'salary' // Salario
  | 'freelance' // Trabajos independientes
  | 'business' // Negocio
  | 'investments' // Inversiones
  | 'rental' // Alquileres
  | 'other'; // Otros

// Estructura de un gasto
export interface Expense {
  id: string;
  name: string;
  amount: number;
  type: ExpenseType;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  isRecurring: boolean; // Si se repite mensualmente
  isAutomaticDebit: boolean; // Si es débito automático
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Estructura de un ingreso
export interface Income {
  id: string;
  name: string;
  amount: number;
  category: IncomeCategory;
  isRecurring: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Periodo (mes/año)
export interface Period {
  month: number; // 1-12
  year: number;
}

// Datos de un mes específico
export interface MonthData {
  period: Period;
  expenses: Expense[];
  incomes: Income[];
}

// Perfil de usuario
export interface Profile {
  id: string;
  name: string;
  type: ProfileType;
  months: MonthData[];
  createdAt: string;
  updatedAt: string;
}

// Datos de la aplicación
export interface AppData {
  profiles: Profile[];
  activeProfileId: string;
  activePeriod: Period;
}

// Resumen de un mes
export interface MonthSummary {
  period: Period;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  expensesByCategory: Record<ExpenseCategory, number>;
  expensesByPaymentMethod: Record<PaymentMethod, number>;
  fixedExpenses: number;
  variableExpenses: number;
  automaticDebits: number;
}

// Comparación entre meses
export interface MonthComparison {
  current: MonthSummary;
  previous: MonthSummary;
  percentageChange: number;
  expenseDifferences: Record<string, { current: number; previous: number; change: number }>;
}

// Labels para mostrar en la UI
export const ExpenseCategoryLabels: Record<ExpenseCategory, string> = {
  housing: 'Vivienda',
  utilities: 'Servicios Básicos',
  entertainment: 'Entretenimiento',
  transport: 'Transporte',
  food: 'Alimentación',
  health: 'Salud',
  education: 'Educación',
  taxes: 'Impuestos',
  insurance: 'Seguros',
  shopping: 'Compras',
  travel: 'Viáticos/Viajes',
  savings: 'Ahorros',
  other: 'Otros',
};

export const IncomeCategoryLabels: Record<IncomeCategory, string> = {
  salary: 'Salario',
  freelance: 'Freelance',
  business: 'Negocio',
  investments: 'Inversiones',
  rental: 'Alquileres',
  other: 'Otros',
};

export const PaymentMethodLabels: Record<PaymentMethod, string> = {
  automatic_debit: 'Débito Automático',
  credit_card: 'Tarjeta de Crédito',
  debit_card: 'Tarjeta de Débito',
  cash: 'Efectivo',
  transfer: 'Transferencia',
  check: 'Cheque',
};

export const ExpenseTypeLabels: Record<ExpenseType, string> = {
  fixed: 'Gasto Fijo',
  variable: 'Gasto Variable',
};
