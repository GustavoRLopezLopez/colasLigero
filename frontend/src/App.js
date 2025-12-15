import React, { useState } from 'react';
import LoginDispensador from './LoginDispensador';
import LoginAtendedor from './LoginAtendedor';
import Dispensador from './Dispensador';
import LoginAdmin from './LoginAdmin';
import AdminDashboard from './AdminDashboard';
import DisplayTV from './DisplayTV';
import './App.css';

function App() {
  const [modulo, setModulo] = useState('selector');
  const [usuario, setUsuario] = useState(null);

  const handleLoginDispensador = (userData) => {
    setUsuario(userData);
    setModulo('dispensador');
  };

    const handleLoginAtendedor = (userData) => {
    setUsuario(userData);
    setModulo('atendedor');
  };

  const handleLoginAdmin = (userData) => {
    setUsuario(userData);
    setModulo('admin');
  };

  const handleLogout = () => {
    setUsuario(null);
    setModulo('selector');
  };

  // Selector de módulos
  if (modulo === 'selector') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 flex items-center justify-center p-6">
        <div className="text-center max-w-7xl">
          <h1 className="text-6xl font-black text-white mb-4">Sistema de Gestión de Colas</h1>
          <p className="text-2xl text-white/80 mb-12">Seleccione el módulo al que desea acceder</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Dispensador */}
            <button
              onClick={() => setModulo('dispensador')}
              className="bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white p-12 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="text-7xl mb-4">🎫</div>
              <h2 className="text-3xl font-bold mb-2">Dispensador</h2>
              <p className="text-white/90 text-lg">Generar tickets de atención</p>
            </button>

            {/* Atendedor */}
            <button
              onClick={() => setModulo('atendedor')}
              className="bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white p-12 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="text-7xl mb-4">🎫</div>
              <h2 className="text-3xl font-bold mb-2">Atendedor</h2>
              <p className="text-white/90 text-lg">Inicia Atención al Cliente</p>
            </button>


            {/* Display */}
            <button
              onClick={() => setModulo('display')}
              className="bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white p-12 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="text-7xl mb-4">📺</div>
              <h2 className="text-3xl font-bold mb-2">Display TV</h2>
              <p className="text-white/90 text-lg">Pantalla de visualización</p>
            </button>

            {/* Administración */}
            <button
              onClick={() => setModulo('admin')}
              className="bg-gradient-to-br from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white p-12 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="text-7xl mb-4">⚙️</div>
              <h2 className="text-3xl font-bold mb-2">Administración</h2>
              <p className="text-white/90 text-lg">Configuración del sistema</p>
            </button>
          </div>

          {/* Botón volver al selector (solo si está en un módulo) */}
          <button
            onClick={() => setModulo('selector')}
            className="mt-8 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-full font-semibold transition-all"
          >
            ← Regresar al selector
          </button>
        </div>
      </div>
    );
  }

  // Módulo Dispensador
  if (modulo === 'dispensador') {
    return !usuario ? (
      <LoginDispensador onLoginSuccess={handleLoginDispensador} />
    ) : (
      <Dispensador usuario={usuario} onLogout={handleLogout} />
    );
  }

  // Módulo Atendedor
  if (modulo === 'atendedor') {
    return !usuario ? (
      <LoginAtendedor onLoginSuccess={handleLoginAtendedor} />
    ) : (
      <Atendedor usuario={usuario} onLogout={handleLogout} />
    );
  }

  // Módulo Display (sin login)
  if (modulo === 'display') {
    return (
      <div className="relative">
        <DisplayTV />
        {/* Botón flotante para volver (esquina superior izquierda) */}
        <button
          onClick={() => setModulo('selector')}
          className="fixed top-4 left-4 z-50 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full font-semibold shadow-lg transition-all"
        >
          ← Salir del Display
        </button>
      </div>
    );
  }

  // Módulo Admin
  if (modulo === 'admin') {
    return !usuario ? (
      <LoginAdmin onLoginSuccess={handleLoginAdmin} />
    ) : (
      <AdminDashboard usuario={usuario} onLogout={handleLogout} />
    );
  }

  return null;
}

export default App;