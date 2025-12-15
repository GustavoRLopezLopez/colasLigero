import React, { useState, useEffect } from 'react';
import { Printer, User, ArrowLeft, CheckCircle } from 'lucide-react';

const Dispensador = () => {
  const [step, setStep] = useState('tipo_atencion');
  const [tiposAtencion, setTiposAtencion] = useState([]);
  const [tiposTicket, setTiposTicket] = useState([]);
  const [selectedAtencion, setSelectedAtencion] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticketGenerado, setTicketGenerado] = useState(null);
  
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

  useEffect(() => {
    cargarTiposAtencion();
  }, []);

  const cargarTiposAtencion = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${CONFIG.API_URL}/tipos-atencion?ambiente_id=${CONFIG.ambiente_id}`);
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

  const cargarTiposTicket = async (tipo_atencion_id) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${CONFIG.API_URL}/tipos-ticket?tipo_atencion_id=${tipo_atencion_id}`);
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
    cargarTiposTicket(atencion.tipo_atencion_id);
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
        ventanilla_id: 0,
        usuario_id: 0,
        tipo_ticket_id: selectedTicket.tipo_ticket_id,
        estado_ticket_id: 1,
        orden: 0,
        dni: formData.dni || null,
        nombre_cliente: formData.nombre_cliente,
        codigo_cliente: formData.codigo_cliente,
        hora_emision: new Date().toISOString(),
        hora_asignacion: null,
        hora_inicio_atencion: null,
        hora_fin_atencion: null,
        es_derivado: false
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        
        <div className="bg-white rounded-t-2xl shadow-lg p-6 mb-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Printer className="w-10 h-10 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Sistema de Tickets - TRI-Satec</h1>
                <p className="text-gray-500">Dispensador de turnos</p>
              </div>
            </div>
            <div className="text-right text-sm text-gray-500">
              <div>{new Date().toLocaleDateString('es-PE')}</div>
              <div className="text-lg font-semibold">{new Date().toLocaleTimeString('es-PE')}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-b-2xl shadow-lg p-8 min-h-[500px]">
          
          {step !== 'tipo_atencion' && step !== 'confirmacion' && (
            <button
              onClick={handleVolver}
              className="mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Volver</span>
            </button>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
              {error}
            </div>
          )}

          {step === 'tipo_atencion' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Seleccione el tipo de atención</h2>
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {tiposAtencion.map((tipo) => (
                    <button
                      key={tipo.tipo_atencion_id}
                      onClick={() => handleSelectAtencion(tipo)}
                      className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 
                               text-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 
                               transition-all duration-200"
                    >
                      <div className="text-xl font-bold mb-2">{tipo.nombre}</div>
                      {/* <div className="text-sm text-blue-100">{tipo.descripcion}</div> */}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'tipo_ticket' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {selectedAtencion?.nombre}
              </h2>
              <p className="text-gray-600 mb-6">Seleccione el tipo de ticket</p>
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {tiposTicket.map((ticket) => (
                    <button
                      key={ticket.tipo_ticket_id}
                      onClick={() => handleSelectTicket(ticket)}
                      className={`p-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 
                                 transition-all duration-200
                                 ${ticket.es_especial 
                                   ? 'bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700' 
                                   : 'bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                                 } text-white`}
                    >
                      <div className="text-4xl font-bold mb-2">{ticket.codigo_impresion}</div>
                      <div className="text-xl font-bold">{ticket.nombre}</div>
                      {ticket.es_especial && (
                        <div className="text-sm mt-2 bg-white/20 rounded px-2 py-1 inline-block">
                          Atención Preferencial
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'formulario' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Ingrese sus datos</h2>
              <div className="max-w-md mx-auto space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código de Cliente / RUC / Suministro *
                  </label>
                  <input
                    type="text"
                    name="codigo_cliente"
                    value={formData.codigo_cliente}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ingrese su código"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    name="nombre_cliente"
                    value={formData.nombre_cliente}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ingrese su nombre"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DNI (Opcional)
                  </label>
                  <input
                    type="text"
                    name="dni"
                    value={formData.dni}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ingrese su DNI"
                    maxLength="8"
                  />
                </div>

                <div className="pt-4 space-y-3">
                  <button
                    onClick={generarTicket}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 
                             text-white font-bold py-4 rounded-lg shadow-lg hover:shadow-xl 
                             transform hover:scale-105 transition-all duration-200 
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? 'Generando...' : 'Generar Ticket'}
                  </button>
                  
                  <button
                    onClick={resetearFormulario}
                    disabled={loading}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-3 rounded-lg 
                             transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'confirmacion' && ticketGenerado && (
            <div className="text-center py-12">
              <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-gray-800 mb-4">¡Ticket Generado!</h2>
              <p className="text-xl text-gray-600 mb-2">Por favor, espere su turno</p>
              
              <div className="mt-8 p-6 bg-blue-50 rounded-xl max-w-md mx-auto">
                <div className="text-sm text-gray-600 mb-2">Su ticket:</div>
                <div className="text-6xl font-bold text-blue-600 mb-2">
                  {ticketGenerado.numero_ticket}
                </div>
                <div className="text-sm text-gray-600">
                    {selectedAtencion?.nombre}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                    Cliente: {formData.nombre_cliente}
                </div>
            </div>
                <p className="text-sm text-gray-500 mt-6">Retornando al inicio en unos segundos...</p>
            </div>
        )}
        </div>
    </div>
</div>);
};
export default Dispensador;

