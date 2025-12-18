import { TrendingUp, Store, ShoppingBag, DollarSign } from 'lucide-react';
import { mockMetrics } from '../data/mockData';
import Layout from '../components/Layout';
import { useData } from '../context/DataContext';
import { useMemo } from 'react';

export default function Dashboard() {
  const { sales, selectedBranch, branches } = useData();
  
  // Calcular métricas basadas en la sucursal seleccionada
  const metrics = useMemo(() => {
    const filteredSales = selectedBranch 
      ? sales.filter(sale => sale.branchId === selectedBranch)
      : sales;
    
    const today = new Date().toDateString();
    const dailySales = filteredSales
      .filter(sale => new Date(sale.date).toDateString() === today)
      .reduce((sum, sale) => sum + sale.total, 0);
    
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const monthlySales = filteredSales
      .filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getMonth() === thisMonth && saleDate.getFullYear() === thisYear;
      })
      .reduce((sum, sale) => sum + sale.total, 0);
    
    const todayOrders = filteredSales.filter(
      sale => new Date(sale.date).toDateString() === today
    ).length;
    
    const activeBranches = selectedBranch 
      ? 1 
      : branches.filter(b => b.isActive).length;
    
    // Calcular productos más vendidos
    const productSales: Record<string, { name: string; sales: number }> = {};
    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = { name: item.productName, sales: 0 };
        }
        productSales[item.productId].sales += item.quantity;
      });
    });
    
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
    
    // Si no hay datos, usar los mock
    if (topProducts.length === 0) {
      return mockMetrics;
    }
    
    const averageTicket = filteredSales.length > 0
      ? filteredSales.reduce((sum, sale) => sum + sale.total, 0) / filteredSales.length
      : 0;
    
    return {
      dailySales,
      monthlySales,
      topProducts: topProducts.length > 0 ? topProducts : mockMetrics.topProducts,
      activeBranches,
      todayOrders,
      averageTicket,
    };
  }, [sales, selectedBranch, branches]);

  const statCards = [
    {
      title: 'Ventas del Día',
      value: `$${metrics.dailySales.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-isabella-navy',
      change: '+12%',
    },
    {
      title: 'Ventas del Mes',
      value: `$${metrics.monthlySales.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-isabella-navy-light',
      change: '+8%',
    },
    {
      title: 'Órdenes Hoy',
      value: metrics.todayOrders.toString(),
      icon: ShoppingBag,
      color: 'bg-isabella-accent',
      change: '+15%',
    },
    {
      title: 'Sucursales Activas',
      value: metrics.activeBranches.toString(),
      icon: Store,
      color: 'bg-isabella-accent-light',
      change: '0%',
    },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Panel de Control</h2>
              {selectedBranch ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500">Sucursal:</span>
                  <span className="px-3 py-1 bg-isabella-navy text-white text-sm font-semibold rounded-md shadow-sm">
                    {branches.find(b => b.id === selectedBranch)?.name}
                  </span>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Vista consolidada de todas las sucursales</p>
              )}
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-xs text-gray-500">Última actualización</p>
              <p className="text-sm font-semibold text-gray-700">{new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          {statCards.map((stat) => (
            <div
              key={stat.title}
              className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className={`${stat.color} w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shadow-sm`}>
                  <stat.icon className="text-white" size={20} />
                </div>
                <span className={`text-sm font-semibold px-2 py-1 rounded-md ${
                  stat.change.startsWith('+') 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : stat.change === '0%'
                    ? 'bg-gray-50 text-gray-600 border border-gray-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {stat.change}
                </span>
              </div>
              <h3 className="text-gray-600 text-xs sm:text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Productos Más Vendidos</h3>
            <div className="space-y-4">
              {metrics.topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 bg-isabella-cream rounded-full flex items-center justify-center">
                    <span className="text-isabella-navy font-bold text-xs sm:text-sm">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-medium truncate">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sales} unidades</p>
                  </div>
                  <div className="flex-shrink-0 w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-isabella-navy h-2 rounded-full transition-all"
                      style={{ width: `${(product.sales / metrics.topProducts[0].sales) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Resumen de Ventas</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Ticket Promedio</span>
                  <span className="text-gray-900 font-bold">${metrics.averageTicket.toFixed(2)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-isabella-accent h-2 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Meta del Mes</span>
                  <span className="text-gray-900 font-bold">
                    {((metrics.monthlySales / 200000) * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-isabella-navy h-2 rounded-full"
                    style={{ width: `${(metrics.monthlySales / 200000) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs uppercase tracking-wide text-gray-500 mb-2 font-semibold">Mejor Día del Mes</p>
                <p className="text-2xl font-bold text-gray-900">$12,450.00</p>
                <p className="text-xs text-gray-500 mt-1">15 de Noviembre, 2025</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
