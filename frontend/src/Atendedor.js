import React, { useState, useEffect } from 'react';
import { 
  Phone, Play, Check, Share2, LogOut, Clock, 
  User, AlertCircle, RefreshCw, XCircle, Monitor, CreditCard
} from 'lucide-react';

const ModuloAtendedor = ({ usuario, ventanilla, onLogout }) => {
  const [ticketActual, setTicketActual] = useState(null);
  const [estadoAtencion, setEstadoAtencion] = useState('sin_ticket');
  const [ticketsEspera, setTicketsEspera] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  const API_URL = 'http://localhost:3001/api';

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (ventanilla?.tipoatencion_id) {
      cargarTicketsEspera();
      const interval = setInterval(cargarTicketsEspera, 5000);
      return () => clearInterval(interval);
    }
  }, [ventanilla]);

  const cargarTicketsEspera = async () => {
    try {
      const response = await fetch(
        `${API_URL}/atendedor/tickets-espera?tipo_atencion_id=${ventanilla.tipoatencion_id}`
      );
      const data = await response.json();
      setTicketsEspera(data);
    } catch (err) {
      console.error('Error al cargar tickets:', err);
    }
  };

  const handleLlamarSiguiente = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/atendedor/llamar-ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ventanilla_id: ventanilla.ventanilla_id,
          usuario_id: usuario.usuario_id,
          tipo_atencion_id: ventanilla.tipoatencion_id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al llamar ticket');
      }

      if (!data.ticket_id) {
        setError(data.mensaje || 'No hay tickets en espera');
        return;
      }

      setTicketActual(data);
      setEstadoAtencion('llamando');
      setSuccess('Ticket llamado correctamente');
      await cargarTicketsEspera();

      playNotificationSound();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleIniciarAtencion = async () => {
    if (!ticketActual) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/atendedor/iniciar-atencion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticketActual.ticket_id
        })
      });

      if (!response.ok) throw new Error('Error al iniciar atención');

      setEstadoAtencion('atendiendo');
      setSuccess('Atención iniciada');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizarAtencion = async () => {
    if (!ticketActual) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/atendedor/finalizar-atencion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticketActual.ticket_id
        })
      });

      if (!response.ok) throw new Error('Error al finalizar atención');

      setSuccess('Atención finalizada correctamente');
      setTimeout(() => {
        setTicketActual(null);
        setEstadoAtencion('sin_ticket');
        setSuccess('');
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDerivar = async () => {
    if (!ticketActual) return;

    if (!confirm('¿Está seguro de derivar este ticket? Se creará un nuevo ticket con los mismos datos.')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/atendedor/derivar-ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticketActual.ticket_id
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Error al derivar ticket');

      setSuccess(`Ticket derivado correctamente. Nuevo ticket: ${data.nuevo_ticket}`);
      setTimeout(() => {
        setTicketActual(null);
        setEstadoAtencion('sin_ticket');
        setSuccess('');
        cargarTicketsEspera();
      }, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarcarAusente = async () => {
    if (!ticketActual) return;

    if (!confirm('¿Marcar cliente como ausente?')) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/atendedor/marcar-ausente`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticketActual.ticket_id
        })
      });

      if (!response.ok) throw new Error('Error al marcar ausente');

      setSuccess('Cliente marcado como ausente');
      setTimeout(() => {
        setTicketActual(null);
        setEstadoAtencion('sin_ticket');
        setSuccess('');
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const playNotificationSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.3;
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
  };

  const getTiempoEspera = (horaEmision) => {
    const ahora = new Date();
    const emision = new Date(horaEmision);
    const diff = Math.floor((ahora - emision) / 60000);
    return diff;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
      
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-2xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Monitor className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-black">Módulo Atendedor XXX</h1>
                <p className="text-blue-100">
                  {ventanilla?.nombre || 'Ventanilla'} - {usuario?.nombre} {usuario?.ape_paterno}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-4xl font-black">
                  {currentTime.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <p className="text-sm text-blue-100">
                  {currentTime.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-semibold">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="container mx-auto px-6 mt-4">
          <div className="bg-red-500/20 border-l-4 border-red-500 p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              <span className="font-semibold">{error}</span>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="container mx-auto px-6 mt-4">
          <div className="bg-green-500/20 border-l-4 border-green-500 p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5" />
              <span className="font-semibold">{success}</span>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-3 gap-6">
          
          <div className="col-span-2 space-y-6">
            
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/20">
              {!ticketActual ? (
                <div className="text-center py-12">
                  <CreditCard className="w-24 h-24 mx-auto mb-4 text-white/40" />
                  <h3 className="text-2xl font-bold mb-2">Sin ticket en atención</h3>
                  <p className="text-white/60 mb-6">Llame al siguiente cliente para comenzar</p>
                  <button
                    onClick={handleLlamarSiguiente}
                    disabled={loading}
                    className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-xl font-bold text-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    <Phone className="w-6 h-6" />
                    {loading ? 'Llamando...' : 'Llamar Siguiente'}
                  </button>
                </div>
              ) : (
                <div>
                  <div className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm text-blue-200 mb-1">Ticket</p>
                        <p className="text-6xl font-black">{ticketActual.ticket}</p>
                      </div>
                      <div className="text-right">
                        <div className={`px-4 py-2 rounded-full font-bold text-lg ${
                          estadoAtencion === 'llamando' ? 'bg-yellow-500 animate-pulse' :
                          estadoAtencion === 'atendiendo' ? 'bg-green-500' : 'bg-gray-500'
                        }`}>
                          {estadoAtencion === 'llamando' && '📢 Llamando'}
                          {estadoAtencion === 'atendiendo' && '✅ En Atención'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-blue-200">Cliente</p>
                        <p className="text-xl font-bold">{ticketActual.nombre_cliente || 'Sin nombre'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-blue-200">Código</p>
                        <p className="text-xl font-bold">{ticketActual.codigo_cliente || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-blue-200">Tipo de Atención</p>
                        <p className="text-lg font-bold">{ticketActual.tipo_atencion_nombre}</p>
                      </div>
                      <div>
                        <p className="text-sm text-blue-200">Tipo de Ticket</p>
                        <p className="text-lg font-bold">{ticketActual.tipo_ticket_nombre}</p>
                      </div>
                    </div>

                    {ticketActual.es_derivado && (
                      <div className="mt-4 px-4 py-2 bg-orange-500/30 border border-orange-500 rounded-lg">
                        <p className="font-semibold">⚠️ Ticket Derivado</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {estadoAtencion === 'llamando' && (
                      <>
                        <button
                          onClick={handleIniciarAtencion}
                          disabled={loading}
                          className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50"
                        >
                          <Play className="w-5 h-5" />
                          Iniciar Atención
                        </button>
                        <button
                          onClick={handleMarcarAusente}
                          disabled={loading}
                          className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50"
                        >
                          <XCircle className="w-5 h-5" />
                          Cliente Ausente
                        </button>
                      </>
                    )}

                    {estadoAtencion === 'atendiendo' && (
                      <>
                        <button
                          onClick={handleFinalizarAtencion}
                          disabled={loading}
                          className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50"
                        >
                          <Check className="w-5 h-5" />
                          Finalizar Atención
                        </button>
                        <button
                          onClick={handleDerivar}
                          disabled={loading}
                          className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50"
                        >
                          <Share2 className="w-5 h-5" />
                          Derivar Ticket
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border-2 border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Tickets en Espera</h3>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-blue-500 rounded-full font-bold">{ticketsEspera.length}</span>
                  <button
                    onClick={cargarTicketsEspera}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Actualizar"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                {ticketsEspera.length === 0 ? (
                  <div className="text-center py-8 text-white/60">
                    <p>No hay tickets en espera</p>
                  </div>
                ) : (
                  ticketsEspera.map((ticket, index) => (
                    <div
                      key={ticket.ticket_id}
                      className={`p-3 rounded-lg border transition-all ${
                        ticket.tiporegistro === 'D' 
                          ? 'bg-orange-500/20 border-orange-500' 
                          : 'bg-white/5 border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl font-black">{ticket.ticket}</span>
                        {ticket.tiporegistro === 'D' && (
                          <span className="px-2 py-1 bg-orange-500 rounded text-xs font-bold">
                            DERIVADO
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-white/80 truncate">{ticket.nombre_cliente}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-white/60">
                        <Clock className="w-3 h-3" />
                        <span>Espera: {getTiempoEspera(ticket.hora_emision)} min</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuloAtendedor;