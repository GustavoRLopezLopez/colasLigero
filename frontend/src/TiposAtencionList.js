import React, { useState, useEffect } from 'react';
import { Edit, Save, X, Search, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const TiposAtencionList = () => {
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    orden: 1,
    visible_es: true,
    grupo_visual: 1
  });

  const API_URL = 'http://localhost:3001/api';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/admin/tipos-atencion`);
      const data = await response.json();
      setDatos(data);
    } catch (err) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (item) => {
    setFormData({
      orden: item.orden,
      visible_es: item.visible_es,
      grupo_visual: item.grupo_visual
    });
    setEditando(item);
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const handleGuardar = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/admin/tipos-atencion/${editando.tipoatencion_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar');
      }

      await cargarDatos();
      setSuccess('Cambios guardados correctamente');
      setTimeout(() => {
        setShowModal(false);
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Error al guardar los datos');
    } finally {
      setLoading(false);
    }
  };

  const datosFiltrados = datos.filter(item =>
    item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.descripcion && item.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      
      {/* Info Alert */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-blue-800 font-semibold">Modo de Edición Restringido</p>
            <p className="text-blue-700 text-sm mt-1">
              Solo puede editar el orden, visibilidad y grupo visual de los tipos de atención existentes.
              No se permite crear nuevos ni eliminar los actuales.
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o descripción..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div className="text-sm text-gray-600 font-semibold">
            Total: {datosFiltrados.length} tipos de atención
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg animate-pulse">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <p className="text-green-700 font-semibold">{success}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
          <p className="text-red-700 font-semibold">{error}</p>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">ID</th>
                <th className="px-6 py-4 text-left font-semibold">Nombre</th>
                <th className="px-6 py-4 text-left font-semibold">Descripción</th>
                <th className="px-6 py-4 text-center font-semibold">Orden</th>
                <th className="px-6 py-4 text-center font-semibold">Grupo Visual</th>
                <th className="px-6 py-4 text-center font-semibold">Estado</th>
                <th className="px-6 py-4 text-center font-semibold">Visible</th>
                <th className="px-6 py-4 text-center font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                      <span className="ml-3 text-gray-600">Cargando...</span>
                    </div>
                  </td>
                </tr>
              ) : datosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    No se encontraron resultados
                  </td>
                </tr>
              ) : (
                datosFiltrados.map((item, index) => (
                  <tr key={item.tipoatencion_id} className={`hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="px-6 py-4 font-semibold text-gray-700">{item.tipoatencion_id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{item.nombre}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.descripcion || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {item.orden}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        item.grupo_visual === 1 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {item.grupo_visual === 1 ? 'Principal' : 'Especial'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.estado ? (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                          Activo
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.visible_es ? (
                        <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-500 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => handleEditar(item)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors font-semibold"
                          title="Editar configuración"
                        >
                          <Edit className="w-4 h-4" />
                          <span>Configurar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && editando && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">Configurar Tipo de Atención</h2>
              <p className="text-purple-100 mt-1">{editando.nombre}</p>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Info del tipo de atención (solo lectura) */}
              <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">ID</p>
                    <p className="text-lg font-bold text-gray-800">{editando.tipoatencion_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Nombre</p>
                    <p className="text-lg font-bold text-gray-800">{editando.nombre}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600 font-semibold">Descripción</p>
                    <p className="text-gray-800">{editando.descripcion || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Campos editables */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Orden de Visualización
                  </label>
                  <input
                    type="number"
                    value={formData.orden}
                    onChange={(e) => setFormData({ ...formData, orden: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-lg font-semibold"
                    min="1"
                    max="99"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Define el orden en que aparecerá en el dispensador (menor número = primero)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Grupo Visual
                  </label>
                  <select
                    value={formData.grupo_visual}
                    onChange={(e) => setFormData({ ...formData, grupo_visual: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-lg font-semibold"
                  >
                    <option value="1">Grupo 1 - Principal (Operaciones comunes)</option>
                    <option value="2">Grupo 2 - Especial (Operaciones especiales)</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Agrupa visualmente los tipos de atención en el dispensador
                  </p>
                </div>

                <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                  <input
                    type="checkbox"
                    checked={formData.visible_es}
                    onChange={(e) => setFormData({ ...formData, visible_es: e.target.checked })}
                    className="w-6 h-6 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 mt-1"
                  />
                  <div className="flex-1">
                    <label className="text-base font-bold text-gray-800 cursor-pointer">
                      Visible en Dispensador
                    </label>
                    <p className="text-sm text-gray-600 mt-1">
                      Si está marcado, este tipo de atención aparecerá como opción en el dispensador de tickets.
                      Si está desmarcado, estará oculto para los usuarios.
                    </p>
                  </div>
                </div>
              </div>

              {/* Advertencia si es Reactivar */}
              {editando.nombre === 'Reactivar' && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-yellow-800 font-semibold">Tipo de Atención Especial</p>
                      <p className="text-yellow-700 text-sm mt-1">
                        "Reactivar" es un tipo de atención especial usado por el módulo de Atendedor.
                        Se recomienda mantenerlo NO VISIBLE en el dispensador.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 p-6 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowModal(false)}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
                Cancelar
              </button>
              <button
                onClick={handleGuardar}
                disabled={loading}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TiposAtencionList;