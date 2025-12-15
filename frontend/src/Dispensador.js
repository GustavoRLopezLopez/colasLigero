import React, { useState, useEffect } from 'react';
import { Printer, ArrowLeft, CheckCircle, Users, AlertCircle, CreditCard, Info, Sparkles, Clock, LogOut } from 'lucide-react';

const Dispensador = ({ usuario, onLogout }) => {
  const [step, setStep] = useState('tipo_atencion');
  const [tiposAtencion, setTiposAtencion] = useState([]);
  const [tiposTicket, setTiposTicket] = useState([]);
  const [selectedAtencion, setSelectedAtencion] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticketGenerado, setTicketGenerado] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const [formData, setFormData] = useState({
    codigo_cliente: '',
    nombre_cliente: '',
    dni: ''
  });

  const CONFIG = {
    ambiente_id: 1,
    dispensador_id: 1,
    oficina_id: 1,
    API_URL: 'http://localhost:3001/api'
  };

  // Iconos y colores por tipo de atención
  const tipoAtencionConfig = [
    { 
      icon: Users, 
      gradient: 'from-blue-500 via-blue-600 to-indigo-600',
      shadowColor: 'shadow-blue-500/60',
      hoverGradient: 'hover:from-blue-600 hover:via-blue-700 hover:to-indigo-700',
      bgAccent: 'bg-blue-500'
    },
    { 
      icon: AlertCircle, 
      gradient: 'from-rose-500 via-red-600 to-pink-600',
      shadowColor: 'shadow-rose-500/60',
      hoverGradient: 'hover:from-rose-600 hover:via-red-700 hover:to-pink-700',
      bgAccent: 'bg-rose-500'
    },
    { 
      icon: CreditCard, 
      gradient: 'from-emerald-500 via-green-600 to-teal-600',
      shadowColor: 'shadow-emerald-500/60',
      hoverGradient: 'hover:from-emerald-600 hover:via-green-700 hover:to-teal-700',
      bgAccent: 'bg-emerald-500'
    },
    { 
      icon: Info, 
      gradient: 'from-purple-500 via-violet-600 to-fuchsia-600',
      shadowColor: 'shadow-purple-500/60',
      hoverGradient: 'hover:from-purple-600 hover:via-violet-700 hover:to-fuchsia-700',
      bgAccent: 'bg-purple-500'
    }
  ];

  useEffect(() => {
    cargarTiposAtencion();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const cargarTiposAtencion = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${CONFIG.API_URL}/tipos-atencion`);
      if (!response.ok) throw new Error('Error al cargar');
      const data = await response.json();
      setTiposAtencion(data);
    } catch (err) {
      setError('Error al conectar con el servidor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cargarTiposTicket = async (tipoatencion_id) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${CONFIG.API_URL}/tipos-ticket?tipo_atencion_id=${tipoatencion_id}`);
      if (!response.ok) throw new Error('Error al cargar');
      const data = await response.json();
      setTiposTicket(data);
    } catch (err) {
      setError('Error al conectar con el servidor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAtencion = (atencion) => {
    setSelectedAtencion(atencion);
    cargarTiposTicket(atencion.tipoatencion_id);
    setStep('tipo_ticket');
  };

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setStep('formulario');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validarFormulario = () => {
    if (!formData.codigo_cliente.trim()) {
      setError('El código de cliente es obligatorio');
      return false;
    }
    if (!formData.nombre_cliente.trim()) {
      setError('El nombre es obligatorio');
      return false;
    }
    return true;
  };

  const generarTicket = async () => {
    if (!validarFormulario()) return;

    setLoading(true);
    setError('');

    try {
      const ticketData = {
        fecha: new Date().toISOString(),
        oficina_id: CONFIG.oficina_id,
        ambiente_id: CONFIG.ambiente_id,
        dispensador_id: CONFIG.dispensador_id,
        tipoTicket_id: selectedTicket.tipoticket_id,
        tipoAtencion_id: selectedAtencion.tipoatencion_id,
        estadosTicket_id: 1, // En espera
        tipoDocumento_id: formData.dni ? 1 : 5, // 1=DNI, 5=Código Suministro
        documento: formData.dni || formData.codigo_cliente,
        nombre_cliente: formData.nombre_cliente,
        codigo_cliente: formData.codigo_cliente,
        hora_emision: new Date().toISOString(),
        sesion_id_origen: usuario.sesion_id // Usar el sesion_id del login
      };

      const response = await fetch(`${CONFIG.API_URL}/ticket/generar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData)
      });

      if (!response.ok) throw new Error('Error al generar ticket');
      
      const result = await response.json();
      setTicketGenerado(result);
      setStep('confirmacion');
      
      setTimeout(() => {
        resetearFormulario();
      }, 8000);

    } catch (err) {
      setError('Error al generar el ticket. Intente nuevamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetearFormulario = () => {
    setStep('tipo_atencion');
    setSelectedAtencion(null);
    setSelectedTicket(null);
    setTicketGenerado(null);
    setFormData({ codigo_cliente: '', nombre_cliente: '', dni: '' });
    setError('');
  };

  const handleVolver = () => {
    setError('');
    if (step === 'tipo_ticket') {
      setStep('tipo_atencion');
      setSelectedAtencion(null);
    } else if (step === 'formulario') {
      setStep('tipo_ticket');
      setSelectedTicket(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6 relative overflow-hidden">
      {/* Efectos de fondo animados */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header mejorado */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 mb-4 border border-white/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-2xl shadow-lg">
                <Printer className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                  Sistema de Tickets
                </h1>
                <p className="text-gray-600 text-lg font-medium mt-1">
                  Operador: {usuario?.nombre} {usuario?.ape_paterno}
                </p>
              </div>
            </div>
            <div className="text-right flex flex-col items-end gap-2">
              <div>
                <div className="text-2xl font-bold text-gray-800">{currentTime.toLocaleTimeString('es-PE')}</div>
                <div className="text-sm text-gray-500 font-medium">{currentTime.toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-semibold">Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contenido Principal */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 min-h-[600px] border border-white/20">
          
          {step !== 'tipo_atencion' && step !== 'confirmacion' && (
            <button
              onClick={handleVolver}
              className="mb-8 flex items-center gap-2 text-white bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 rounded-full hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Volver</span>
            </button>
          )}

          {error && (
            <div className="mb-8 p-5 bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 text-red-700 rounded-xl shadow-lg animate-pulse">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6" />
                <span className="font-semibold">{error}</span>
              </div>
            </div>
          )}

          {/* PASO 1: Seleccionar Tipo de Atención */}
          {step === 'tipo_atencion' && (
            <div className="animate-fade-in">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-3">
                  ¿Qué tipo de atención necesitas?
                </h2>
                <p className="text-gray-600 text-lg">Selecciona una opción para continuar</p>
              </div>
              
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="mt-4 text-gray-600 font-semibold">Cargando opciones...</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  {tiposAtencion.map((tipo, index) => {
                    const config = tipoAtencionConfig[index % tipoAtencionConfig.length];
                    const Icon = config.icon;
                    
                    return (
                      <button
                        key={tipo.tipoatencion_id}
                        onClick={() => handleSelectAtencion(tipo)}
                        className={`group relative p-8 bg-gradient-to-br ${config.gradient} ${config.hoverGradient}
                                 text-white rounded-3xl shadow-2xl ${config.shadowColor}
                                 hover:shadow-3xl transform hover:scale-105 hover:-translate-y-2
                                 transition-all duration-300 overflow-hidden min-h-[220px] flex flex-col justify-between`}
                      >
                        {/* Efecto de brillo */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        
                        <div className="relative z-10 flex flex-col h-full">
                          <div className="flex items-center justify-between mb-4">
                            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                              <Icon className="w-10 h-10" />
                            </div>
                            <Sparkles className="w-6 h-6 animate-pulse" />
                          </div>
                          
                          <div className="flex-grow flex flex-col justify-center">
                            <h3 className="text-3xl font-black mb-3 leading-tight">{tipo.nombre}</h3>
                            <p className="text-white/90 text-base font-medium leading-relaxed">{tipo.descripcion}</p>
                          </div>
                          
                          <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            <span>Toca para seleccionar</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PASO 2: Seleccionar Tipo de Ticket */}
          {step === 'tipo_ticket' && (
            <div className="animate-fade-in">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-3">
                  {selectedAtencion?.nombre}
                </h2>
                <p className="text-gray-600 text-lg">Elige el tipo de ticket que necesitas</p>
              </div>
              
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                    <p className="mt-4 text-gray-600 font-semibold">Cargando tickets...</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  {tiposTicket.map((ticket, index) => {
                    // Colores alternados para tipos de ticket
                    const ticketColors = [
                      {
                        gradient: 'from-amber-500 via-orange-600 to-red-600',
                        hover: 'hover:from-amber-600 hover:via-orange-700 hover:to-red-700',
                        shadow: 'shadow-amber-500/60',
                        bg: 'bg-amber-500'
                      },
                      {
                        gradient: 'from-cyan-500 via-blue-600 to-indigo-600',
                        hover: 'hover:from-cyan-600 hover:via-blue-700 hover:to-indigo-700',
                        shadow: 'shadow-cyan-500/60',
                        bg: 'bg-cyan-500'
                      },
                      {
                        gradient: 'from-lime-500 via-green-600 to-emerald-600',
                        hover: 'hover:from-lime-600 hover:via-green-700 hover:to-emerald-700',
                        shadow: 'shadow-lime-500/60',
                        bg: 'bg-lime-500'
                      },
                      {
                        gradient: 'from-pink-500 via-rose-600 to-red-600',
                        hover: 'hover:from-pink-600 hover:via-rose-700 hover:to-red-700',
                        shadow: 'shadow-pink-500/60',
                        bg: 'bg-pink-500'
                      }
                    ];
                    
                    const color = ticket.es_especial 
                      ? ticketColors[0] // Preferenciales siempre en dorado/naranja
                      : ticketColors[index % ticketColors.length];
                    
                    return (
                      <button
                        key={ticket.tipoticket_id}
                        onClick={() => handleSelectTicket(ticket)}
                        className={`group relative p-8 rounded-3xl shadow-2xl
                                   hover:shadow-3xl transform hover:scale-105 hover:-translate-y-2
                                   transition-all duration-300 overflow-hidden
                                   bg-gradient-to-br ${color.gradient} ${color.hover} ${color.shadow}
                                   text-white min-h-[220px] flex flex-col justify-between`}
                      >
                        {/* Efecto de brillo */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        
                        <div className="relative z-10 flex flex-col h-full">
                          <div className="flex items-center justify-between mb-6">
                            <div className="bg-white/20 backdrop-blur-sm px-8 py-4 rounded-2xl shadow-lg">
                              <span className="text-6xl font-black">{ticket.codigo_impresion}</span>
                            </div>
                            {ticket.es_especial && (
                              <Sparkles className="w-8 h-8 animate-pulse" />
                            )}
                          </div>
                          
                          <div className="flex-grow flex flex-col justify-center">
                            <h3 className="text-3xl font-black mb-3 leading-tight">{ticket.nombre}</h3>
                            
                            {ticket.es_especial && (
                              <div className="inline-block px-4 py-2 bg-white/30 backdrop-blur-sm rounded-full text-sm font-bold animate-pulse">
                                ⭐ Atención Prioritaria
                              </div>
                            )}
                          </div>
                          
                          <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
                            <Clock className="w-4 h-4" />
                            <span>Selecciona este ticket</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PASO 3: Formulario */}
          {step === 'formulario' && (
            <div className="animate-fade-in">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-3">
                  Ingresa tus datos
                </h2>
                <p className="text-gray-600 text-lg">Completa la información para generar tu ticket</p>
              </div>
              
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-2xl shadow-lg">
                  <label className="block text-lg font-bold text-gray-800 mb-3">
                    Código de Cliente / RUC / Suministro *
                  </label>
                  <input
                    type="text"
                    name="codigo_cliente"
                    value={formData.codigo_cliente}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 shadow-inner"
                    placeholder="Ingrese su código"
                  />
                </div>
                
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-8 rounded-2xl shadow-lg">
                  <label className="block text-lg font-bold text-gray-800 mb-3">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    name="nombre_cliente"
                    value={formData.nombre_cliente}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 shadow-inner"
                    placeholder="Ingrese su nombre"
                  />
                </div>

                <div className="bg-gradient-to-r from-pink-50 to-orange-50 p-8 rounded-2xl shadow-lg">
                  <label className="block text-lg font-bold text-gray-800 mb-3">
                    DNI (Opcional)
                  </label>
                  <input
                    type="text"
                    name="dni"
                    value={formData.dni}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-pink-500/50 focus:border-pink-500 transition-all duration-300 shadow-inner"
                    placeholder="Ingrese su DNI"
                    maxLength="8"
                  />
                </div>

                <div className="pt-6 space-y-4">
                  <button
                    onClick={generarTicket}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 
                             text-white font-black text-xl py-6 rounded-2xl shadow-2xl hover:shadow-3xl 
                             transform hover:scale-105 transition-all duration-300 
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                             relative overflow-hidden group"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-3">
                      {loading ? (
                        <>
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Generando...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-6 h-6" />
                          Generar Mi Ticket
                          <Sparkles className="w-6 h-6" />
                        </>
                      )}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </button>
                  
                  <button
                    onClick={resetearFormulario}
                    disabled={loading}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-lg py-4 rounded-xl 
                             transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-xl"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PASO 4: Confirmación */}
          {step === 'confirmacion' && ticketGenerado && (
            <div className="text-center py-12 animate-fade-in">
              <div className="relative inline-block mb-8">
                <CheckCircle className="w-32 h-32 text-green-500 mx-auto animate-bounce" />
                <div className="absolute inset-0 bg-green-500/20 rounded-full blur-3xl animate-pulse"></div>
              </div>
              
              <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-4">
                ¡Ticket Generado Exitosamente!
              </h2>
              <p className="text-2xl text-gray-600 mb-2 font-semibold">Por favor, espera tu turno</p>
              
              <div className="mt-12 p-10 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-3xl max-w-2xl mx-auto shadow-2xl border-4 border-blue-200">
                <div className="text-lg text-gray-600 mb-4 font-semibold">Tu número de ticket es:</div>
                <div className="relative">
                  <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 mb-4 animate-pulse">
                    {ticketGenerado.numero_ticket}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl"></div>
                </div>
                
                <div className="mt-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg">
                  <div className="text-lg text-gray-700 font-bold mb-2">
                    {selectedAtencion?.nombre} - {selectedTicket?.nombre}
                  </div>
                  <div className="text-sm text-gray-600">
                    Cliente: <span className="font-semibold">{formData.nombre_cliente}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Código: <span className="font-semibold">{formData.codigo_cliente}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-center gap-3 text-gray-500">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                <p className="text-lg font-semibold">Regresando al inicio en unos segundos...</p>
                <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-white/80 backdrop-blur-sm bg-white/10 rounded-2xl p-4 shadow-lg">
          <p className="font-semibold">Ambiente: {CONFIG.ambiente_id} | Dispensador: {CONFIG.dispensador_id}</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Dispensador;