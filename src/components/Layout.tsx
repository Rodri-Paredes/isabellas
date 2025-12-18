import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Package, Store, ShoppingCart, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useState } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { branches, selectedBranch, setSelectedBranch } = useData();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/products', icon: Package, label: 'Productos' },
    { to: '/branches', icon: Store, label: 'Sucursales' },
    { to: '/sales', icon: ShoppingCart, label: 'Nueva Venta' },
  ];

  return (
    <div className="min-h-screen bg-isabella-cream-light">
      <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden mr-3 text-gray-600 hover:text-isabella-navy"
              >
                {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-isabella-navy">
                Isabella's
              </h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden md:block">
                <select
                  value={selectedBranch || ''}
                  onChange={(e) => setSelectedBranch(e.target.value || null)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-isabella-navy focus:border-transparent outline-none bg-white hover:border-isabella-navy transition-colors"
                >
                  <option value="">Todas las sucursales</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="hidden lg:block text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-isabella-navy transition-colors"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden transition-opacity ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-white shadow-lg z-30 transition-transform transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="p-6">
          <div className="mb-6 pb-4 border-b border-gray-200 md:hidden">
            <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
              Filtrar por sucursal
            </label>
            <select
              value={selectedBranch || ''}
              onChange={(e) => setSelectedBranch(e.target.value || null)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-isabella-navy focus:border-isabella-navy outline-none bg-white transition-all"
            >
              <option value="">Todas las sucursales</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
          <nav className="space-y-2">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-isabella-cream text-isabella-navy'
                      : 'text-gray-700 hover:bg-isabella-cream hover:text-isabella-navy'
                  }`
                }
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <main className="lg:ml-64 pt-16 min-h-screen flex flex-col">
        <div className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">{children}</div>
        <footer className="bg-white border-t border-gray-200 py-4 px-3 sm:px-4 md:px-6 lg:px-8 mt-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-500">
              <p>© {new Date().getFullYear()} Isabella's. Todos los derechos reservados.</p>
              <p className="flex items-center gap-4">
                <span>Sistema de Gestión v1.0</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">Soporte: soporte@isabellas.com</span>
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
