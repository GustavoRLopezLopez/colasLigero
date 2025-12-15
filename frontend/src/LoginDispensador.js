import React, { useState } from 'react';
import { Lock, User, AlertCircle, Loader } from 'lucide-react';

const LoginDispensador = ({ onLoginSuccess }) => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = 'http://localhost:3001/api';

  const handlePinChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Solo números
    if (value.length <= 4) {
      setPin(value);
      setError('');
    }
  };

  const handleNumberClick = (num) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError('');
    }
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleLogin = async () => {
    if (pin.length !== 4) {
      setError('Debe ingresar un PIN de 4 dígitos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/login-dispensador`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'PIN incorrecto');
      }

      // Login exitoso - incluir sesion_id en el objeto usuario
      onLoginSuccess({
        ...data.usuario,
        sesion_id: data.sesion_id
      });

    } catch (err) {
      setError(err.message || 'Error al validar el PIN');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && pin.length === 4) {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-6">
      {/* Efectos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Card Principal */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4 shadow-lg">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
              Acceso Dispensador
            </h1>
            <p className="text-gray-600">Ingrese su PIN de 4 dígitos</p>
          </div>

          {/* Display PIN */}
          <div className="mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-bold
                            transition-all duration-300 ${
                    pin.length > index
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg scale-110'
                      : 'bg-gray-100 text-gray-300'
                  }`}
                >
                  {pin.length > index ? '●' : '○'}
                </div>
              ))}
            </div>

            {/* Input oculto para teclado físico */}
            <input
              type="password"
              inputMode="numeric"
              maxLength="4"
              value={pin}
              onChange={handlePinChange}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl 
                       focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              placeholder="Ingrese PIN"
              autoFocus
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-700 font-semibold">{error}</span>
              </div>
            </div>
          )}

          {/* Teclado Numérico */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberClick(num.toString())}
                disabled={loading}
                className="h-16 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-blue-100 hover:to-purple-100
                         rounded-xl font-bold text-2xl text-gray-700 hover:text-blue-600
                         shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {num}
              </button>
            ))}
            <button
              onClick={handleClear}
              disabled={loading}
              className="h-16 bg-gradient-to-br from-red-100 to-red-200 hover:from-red-200 hover:to-red-300
                       rounded-xl font-bold text-lg text-red-600 hover:text-red-700
                       shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Borrar
            </button>
            <button
              onClick={() => handleNumberClick('0')}
              disabled={loading}
              className="h-16 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-blue-100 hover:to-purple-100
                       rounded-xl font-bold text-2xl text-gray-700 hover:text-blue-600
                       shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              0
            </button>
            <button
              onClick={handleLogin}
              disabled={loading || pin.length !== 4}
              className="h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700
                       rounded-xl font-bold text-lg text-white
                       shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                       flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Validando...</span>
                </>
              ) : (
                <>
                  <User className="w-5 h-5" />
                  <span>Entrar</span>
                </>
              )}
            </button>
          </div>

          {/* Información adicional */}
          <div className="text-center text-sm text-gray-500">
            <p>Sistema de Gestión de Colas v2.0</p>
            <p className="mt-1">Módulo Dispensador</p>
          </div>
        </div>

        {/* Ayuda */}
        <div className="mt-6 text-center text-white/80 text-sm">
          <p>¿Problemas para acceder?</p>
          <p className="mt-1">Contacte al administrador del sistema</p>
        </div>
      </div>
    </div>
  );
};

export default LoginDispensador;