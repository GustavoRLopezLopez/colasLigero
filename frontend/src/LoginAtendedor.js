import React, { useState, useEffect } from 'react';
import { Monitor, User, Lock, AlertCircle, Loader, CheckCircle } from 'lucide-react';

const LoginAtendedor = ({ onLoginSuccess }) => {
  const [step, setStep] = useState('login'); // login, seleccionar_ventanilla
  const [usuario, setUsuario] = useState(null);
//   const [ventanillas, setVentanillas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    login: '',
    clave: ''
  });

  const API_URL = 'http://localhost:3001/api';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleLogin = async () => {
    if (!formData.login || !formData.clave) {
      setError('Complete todos los campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/login-atendedor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Credenciales incorrectas');
      }

      setUsuario(data.usuario);
      setStep('seleccionar_ventanilla');
      cargarVentanillas();

    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const cargarVentanillas = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/atendedor/ventanillas-disponibles`);
      const data = await response.json();
      setVentanillas(data);
    } catch (err) {
      setError('Error al cargar ventanillas');
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionarVentanilla = (ventanilla) => {
    onLoginSuccess(usuario, ventanilla);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && step === 'login') {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
      {/* Efectos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl">
        
        {/* PASO 1: Login */}
        {step === 'login' && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 max-w-md mx-auto">
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mb-4 shadow-lg">
                <Monitor className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
                Módulo Atendedor ZZZ
              </h1>
              <p className="text-gray-600">Ingrese sus credenciales</p>
            </div>

            <div className="space-y-6">
              
              {error && (
                <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-700 font-semibold">{error}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="login"
                    value={formData.login}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                    placeholder="Ingrese su usuario"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    name="clave"
                    value={formData.clave}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                    placeholder="Ingrese su contraseña"
                  />
                </div>
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700
                         text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl 
                         transform hover:scale-105 transition-all duration-200 
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                         flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Validando...</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-5 h-5" />
                    <span>Iniciar Sesión</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-gray-500">
              <p>Sistema de Gestión de Colas v3.0</p>
              <p className="mt-1">Usuario de prueba: jperez / pass123</p>
            </div>
          </div>
        )}

        {/* PASO 2: Seleccionar Ventanilla */}
        {step === 'seleccionar_ventanilla' && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20">
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-4 shadow-lg">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-black text-gray-800 mb-2">
                Bienvenido, {usuario?.nombre} {usuario?.ape_paterno}
              </h2>
              <p className="text-gray-600 text-lg">Seleccione la ventanilla donde va a atender</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block">
                  <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <p className="mt-4 text-gray-600 font-semibold">Cargando ventanillas...</p>
                </div>
              </div>
            ) : ventanillas.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <p className="text-xl text-gray-600">No hay ventanillas disponibles</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {ventanillas.map((ventanilla) => (
                  <button
                    key={ventanilla.ventanilla_id}
                    onClick={() => handleSeleccionarVentanilla(ventanilla)}
                    className="group relative p-8 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700
                             text-white rounded-2xl shadow-lg hover:shadow-2xl 
                             transform hover:scale-105 transition-all duration-300 overflow-hidden"
                  >
                    {/* Efecto de brillo */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    
                    <div className="relative z-10">
                      <Monitor className="w-12 h-12 mx-auto mb-3" />
                      <p className="text-3xl font-black mb-2">{ventanilla.nombre}</p>
                      <p className="text-sm text-blue-100">{ventanilla.tipo_atencion_nombre}</p>
                      <div className="mt-4 pt-4 border-t border-white/30">
                        <p className="text-xs text-blue-100">
                          {ventanilla.descripcion || 'Ventanilla de atención'}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginAtendedor;