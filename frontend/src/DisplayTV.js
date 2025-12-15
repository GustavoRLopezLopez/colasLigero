import React, { useState, useEffect } from 'react';
import { Volume2, Clock, Users } from 'lucide-react';

const DisplayTV = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ticketsLlamando, setTicketsLlamando] = useState([]);
  const [ticketsEspera, setTicketsEspera] = useState([]);
  const [showVideo, setShowVideo] = useState(false);

  const API_URL = 'http://localhost:3001/api';

  // Actualizar reloj cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Cargar tickets cada 3 segundos
  useEffect(() => {
    cargarTickets();
    const interval = setInterval(cargarTickets, 3000);
    return () => clearInterval(interval);
  }, []);

  // Mostrar video cada 30 segundos si no hay tickets
  useEffect(() => {
    const checkVideo = () => {
      if (ticketsLlamando.length === 0 && ticketsEspera.length === 0) {
        setShowVideo(true);
      } else {
        setShowVideo(false);
      }
    };
    
    checkVideo();
    const interval = setInterval(checkVideo, 30000);
    return () => clearInterval(interval);
  }, [ticketsLlamando, ticketsEspera]);

  const cargarTickets = async () => {
    try {
      const response = await fetch(`${API_URL}/display/tickets`);
      const data = await response.json();
      
      // Filtrar tickets llamando (estado 2)
      const llamando = data.filter(t => t.estadosticket_id === 2);
      setTicketsLlamando(llamando);
      
      // Filtrar tickets en espera (estado 1)
      const espera = data.filter(t => t.estadosticket_id === 1).slice(0, 10);
      setTicketsEspera(espera);
    } catch (err) {
      console.error('Error al cargar tickets:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-2xl">
        <div className="container mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                <Users className="w-12 h-12" />
              </div>
              <div>
                <h1 className="text-5xl font-black">Sistema de Turnos</h1>
                <p className="text-xl text-blue-100 mt-1">Bienvenido a nuestra atención</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-3 text-6xl font-black">
                <Clock className="w-16 h-16" />
                <span>{currentTime.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p className="text-xl text-blue-100 mt-2">
                {currentTime.toLocaleDateString('es-PE', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      {showVideo ? (
        // Sección de Video cuando no hay tickets
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <div className="text-9xl mb-8 animate-pulse">📺</div>
            <h2 className="text-6xl font-bold mb-4">¡Gracias por su visita!</h2>
            <p className="text-3xl text-blue-200">
              No hay tickets en espera en este momento
            </p>
          </div>
        </div>
      ) : (
        <div className="container mx-auto px-8 py-8">
          <div className="grid grid-cols-2 gap-8 h-[calc(100vh-250px)]">
            
            {/* Columna Izquierda - Tickets Siendo Llamados */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center gap-4 mb-4">
                  <Volume2 className="w-12 h-12 animate-pulse" />
                  <h2 className="text-4xl font-black">LLAMANDO AHORA</h2>
                </div>
              </div>

              <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-400px)] pr-4 scrollbar-thin">
                {ticketsLlamando.length === 0 ? (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-12 text-center">
                    <p className="text-3xl text-white/60">No hay tickets siendo llamados</p>
                  </div>
                ) : (
                  ticketsLlamando.map((ticket) => (
                    <div
                      key={ticket.ticket_id}
                      className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 shadow-2xl animate-pulse"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-2xl text-orange-900 font-semibold mb-2">
                            {ticket.tipo_atencion_nombre}
                          </p>
                          <p className="text-8xl font-black text-white drop-shadow-2xl">
                            {ticket.ticket}
                          </p>
                          <p className="text-xl text-orange-900 mt-2">
                            {ticket.nombre_cliente || 'Cliente'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl text-orange-900 font-semibold mb-2">Ventanilla</p>
                          <p className="text-9xl font-black text-white drop-shadow-2xl">
                            {ticket.ventanilla_id || '--'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Columna Derecha - Tickets en Espera */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-4xl font-black">EN ESPERA</h2>
                  <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full">
                    <span className="text-3xl font-black">{ticketsEspera.length}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-400px)] pr-4 scrollbar-thin">
                {ticketsEspera.length === 0 ? (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-12 text-center">
                    <p className="text-3xl text-white/60">No hay tickets en espera</p>
                  </div>
                ) : (
                  ticketsEspera.map((ticket, index) => (
                    <div
                      key={ticket.ticket_id}
                      className="bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl p-6 transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className="bg-blue-500 rounded-full w-16 h-16 flex items-center justify-center">
                            <span className="text-3xl font-black">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-4xl font-black">{ticket.ticket}</p>
                            <p className="text-xl text-blue-200">{ticket.tipo_atencion_nombre}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg text-blue-200">
                            {new Date(ticket.hora_emision).toLocaleTimeString('es-PE', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-slate-800 to-slate-900 py-4 shadow-2xl">
        <div className="container mx-auto px-8">
          <div className="flex items-center justify-between">
            <p className="text-2xl font-semibold text-slate-300">
              Por favor, manténgase atento al llamado de su número
            </p>
            <div className="flex items-center gap-4">
              <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xl text-slate-300">Sistema en línea</span>
            </div>
          </div>
        </div>
      </div>

      {/* Estilos personalizados para scrollbar */}
      <style jsx>{`
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
};

export default DisplayTV;