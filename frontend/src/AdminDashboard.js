import React, { useState } from 'react';
import { 
  LayoutDashboard, Users, Ticket, Monitor, 
  Settings, LogOut, Menu, X, List
} from 'lucide-react';

import UsuariosList from './UsuariosList';
import TiposAtencionList from './TiposAtencionList';

// // Importar componente de Usuarios
// const UsuariosList = () => {
//   return (
//     <div className="bg-white rounded-xl shadow-lg p-12 text-center">
//       <div className="text-6xl mb-4">👥</div>
//       <h2 className="text-3xl font-bold text-gray-800 mb-4">Gestión de Usuarios</h2>
//       <p className="text-xl text-gray-600 mb-6">
//         Cargando módulo...
//       </p>
//       <p className="text-gray-500">
//         Por favor, cree el archivo UsuariosList.js siguiendo las instrucciones
//       </p>
//     </div>
//   );
// };

const AdminDashboard = ({ usuario, onLogout }) => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tiposAtencion', label: 'Tipos de Atención', icon: List },
    { id: 'tiposTicket', label: 'Tipos de Ticket', icon: Ticket },
    { id: 'usuarios', label: 'Usuarios', icon: Users },
    { id: 'ventanillas', label: 'Ventanillas', icon: Monitor },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardHome />;
      case 'tiposAtencion':
        return <TiposAtencionList />; // ← CAMBIAR AQUÍ
      case 'tiposTicket':
        return <ComingSoon titulo="Tipos de Ticket" />;
      case 'usuarios':
        return <UsuariosList />;
      case 'ventanillas':
        return <ComingSoon titulo="Ventanillas" />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-purple-900 to-indigo-900 text-white transition-all duration-300 flex flex-col`}>
        
        {/* Header Sidebar */}
        <div className="p-4 border-b border-purple-700">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center gap-2">
                <Settings className="w-6 h-6" />
                <span className="font-bold">Admin Panel</span>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive 
                    ? 'bg-purple-700 shadow-lg' 
                    : 'hover:bg-purple-800'
                  }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-purple-700">
          {sidebarOpen && (
            <div className="mb-3 pb-3 border-b border-purple-700">
              <p className="text-sm text-purple-200">Sesión iniciada como:</p>
              <p className="font-bold truncate">{usuario?.nombre} {usuario?.ape_paterno}</p>
              <p className="text-xs text-purple-300">{usuario?.login}</p>
            </div>
          )}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Cerrar Sesión</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        
        {/* Top Bar */}
        <div className="bg-white shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                {menuItems.find(item => item.id === currentView)?.label || 'Dashboard'}
              </h1>
              <p className="text-gray-600 mt-1">Sistema de Gestión de Colas - Administración Local</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">{new Date().toLocaleDateString('es-PE', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
              <p className="text-lg font-semibold text-gray-800">
                {new Date().toLocaleTimeString('es-PE')}
              </p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

// Componente Dashboard Home
const DashboardHome = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Tipos de Atención"
          value="9"
          icon={List}
          color="from-blue-500 to-blue-600"
        />
        <StatsCard
          title="Tipos de Ticket"
          value="17"
          icon={Ticket}
          color="from-green-500 to-green-600"
        />
        <StatsCard
          title="Usuarios Activos"
          value="6"
          icon={Users}
          color="from-purple-500 to-purple-600"
        />
        <StatsCard
          title="Ventanillas"
          value="8"
          icon={Monitor}
          color="from-orange-500 to-orange-600"
        />
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Bienvenido al Panel de Administración</h2>
        <p className="text-gray-600 mb-4">
          Desde este panel puedes gestionar todas las configuraciones del sistema de colas.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard
            title="Tipos de Atención"
            description="Gestiona los diferentes tipos de atención que se ofrecen (General, Reclamos, Pagos, etc.)"
          />
          <InfoCard
            title="Tipos de Ticket"
            description="Configura los tipos de ticket para cada tipo de atención (Preferencial, Regular, Express, etc.)"
          />
          <InfoCard
            title="Usuarios"
            description="Administra los usuarios del sistema, sus perfiles y permisos de acceso"
          />
          <InfoCard
            title="Ventanillas"
            description="Configura las ventanillas de atención y asígnalas a tipos de atención específicos"
          />
        </div>
      </div>
    </div>
  );
};

// Componente Coming Soon
const ComingSoon = ({ titulo }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
      <div className="text-6xl mb-4">🚧</div>
      <h2 className="text-3xl font-bold text-gray-800 mb-4">{titulo}</h2>
      <p className="text-xl text-gray-600 mb-6">
        Este módulo está en desarrollo
      </p>
      <p className="text-gray-500">
        Próximamente podrás gestionar {titulo.toLowerCase()} desde aquí
      </p>
    </div>
  );
};

const StatsCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-xl shadow-lg p-6 text-white`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm font-medium">{title}</p>
          <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
        <Icon className="w-12 h-12 text-white/80" />
      </div>
    </div>
  );
};

const InfoCard = ({ title, description }) => {
  return (
    <div className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 transition-colors">
      <h3 className="font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default AdminDashboard;