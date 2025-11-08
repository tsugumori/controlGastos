# Control de Gastos Personales

Sistema personalizado para llevar control de gastos personales y familiares.

## Características

- ✅ **Gestión de perfiles**: Crea perfiles separados para diferentes personas (personal, esposa/o)
- ✅ **Vista consolidada**: Visualiza los gastos e ingresos del hogar en conjunto
- ✅ **Gastos fijos y variables**: Clasifica tus gastos por tipo
- ✅ **Doble clasificación**: Organiza gastos por categoría funcional Y método de pago
- ✅ **Débitos automáticos**: Identifica fácilmente los cargos automáticos
- ✅ **Comparación mensual**: Compara tus gastos mes a mes con porcentajes de cambio
- ✅ **Gráficos interactivos**: Visualiza tus finanzas con gráficos de barras y circulares
- ✅ **Persistencia local**: Todos los datos se guardan en tu navegador (LocalStorage)
- ✅ **Interfaz minimalista**: Diseño limpio enfocado en los datos

## Tecnologías

- **React 18** + **TypeScript**
- **Vite** - Build tool
- **TailwindCSS** - Estilos
- **Recharts** - Gráficos
- **Lucide React** - Iconos

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Uso

1. **Crear perfiles**: Usa el botón "+" en el header para crear perfiles separados
2. **Agregar ingresos**: Haz clic en "Agregar Ingreso" y completa el formulario
3. **Agregar gastos**: Haz clic en "Agregar Gasto" y especifica:
   - Nombre del gasto
   - Monto
   - Tipo (fijo/variable)
   - Categoría (vivienda, servicios, entretenimiento, etc.)
   - Método de pago
   - Si es débito automático
4. **Navegar entre meses**: Usa las flechas en el header
5. **Ver comparación**: Cambia a la pestaña "Comparación Mensual"
6. **Vista consolidada**: Selecciona "Vista Consolidada" en el selector de perfil

## Solución al problema de débitos automáticos

Este sistema resuelve el problema común de clasificación de débitos automáticos (como Netflix, Spotify, etc.) usando **doble clasificación**:

1. **Categoría funcional**: ¿Para qué es? (Entretenimiento, Servicios, etc.)
2. **Método de pago**: ¿Cómo se paga? (Débito automático, Tarjeta de crédito, etc.)

Esto permite ver:
- Todos los débitos automáticos juntos
- Todos los gastos de tarjeta
- Gastos por categoría
- Y mucho más

## Licencia

MIT
