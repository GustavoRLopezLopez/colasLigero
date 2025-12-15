import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X, Search, CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react';

const UsuariosList = () => {
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    turno_id: 1,
    perfil_id: 2,
    dni: '',
    codigo: '',
    nombre: '',
    ape_paterno: '',
    ape_materno: '',
    login: '',
    clave: '',
    pin: '',
    estado: true
  });

  const API_URL = 'http://localhost:3001/api';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/admin/usuarios`);
      const data = await response.json();
      setDatos(data);
    } catch (err) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleNuevo = () => {
    setFormData({
      turno_id: 1,
      perfil_id: 2,
      dni: '',
      codigo: `USR${String(datos.length + 1).padStart(3, '0')}`,
      nombre: '',
      ape_paterno: '',
      ape_materno: '',
      login: '',
      clave: '',
      pin: '',
      estado: true
    });
    setEditando(null);
    setShowModal(true);
    setShowPassword(false);
  };

  const handleEditar = (item) => {
    setFormData({
      turno_id: item.turno_id,
      perfil_id: item.perfil_id,
      dni: item.dni,
      codigo: item.codigo,
      nombre: item.nombre,
      ape_paterno: item.ape_paterno,
      ape_materno: item.ape_materno,
      login: item.login,
      clave: item.clave,
      pin: item.pin,
      estado: item.estado
    });
    setEditando(item);
    setShowModal(true);
    setShowPassword(false);
  };

  const validarFormulario = () => {
    if (!formData.dni || formData.dni.length !== 8) {
      setError('El DNI debe tener 8 dígitos');
      return false;
    }
    if (!formData.nombre.trim()) {
      setError('El nombre es obligatorio');
      return false;
    }
    if (!formData.ape_paterno.trim()) {
      setError('El apellido paterno es obligatorio');
      return false;
    }
    if (!formData.login.trim()) {
      setError('El login es obligatorio');
      return false;
    }
    if (!formData.clave.trim()) {
      setError('La contraseña es obligatoria');
      return false;
    }
    if (!formData.pin || formData.pin.length !== 4) {
      setError('El PIN debe tener 4 dígitos');
      return false;
    }
    return true;
  };

  const handleGuardar = async () => {
    if (!validarFormulario()) return;

    setLoading(true);
    setError('');

    try {
      const url = editando
        ? `${API_URL}/admin/usuarios/${editando.usuario_id}`
        : `${API_URL}/admin/usuarios`;

      const response = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar');
      }

      await cargarDatos();
      setShowModal(false);
    } catch (err) {
      setError(err.message || 'Error al guardar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!confirm('¿Está seguro de eliminar este usuario?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/admin/usuarios/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Error al eliminar');

      await cargarDatos();
    } catch (err) {
      setError('Error al eliminar. El usuario puede tener registros relacionados.');
    } finally {
      setLoading(false);
    }
  };

  const datosFiltrados = datos.filter(item =>
    item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.ape_paterno.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.ape_materno.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.dni.includes(searchTerm) ||
    item.login.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, apellidos, DNI o login..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <button
            onClick={handleNuevo}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5" />
            Nuevo Usuario
          </button>
        </div>
      </div>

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
                <th className="px-6 py-4 text-left font-semibold">DNI</th>
                <th className="px-6 py-4 text-left font-semibold">Código</th>
                <th className="px-6 py-4 text-left font-semibold">Nombre Completo</th>
                <th className="px-6 py-4 text-left font-semibold">Login</th>
                <th className="px-6 py-4 text-center font-semibold">PIN</th>
                <th className="px-6 py-4 text-center font-semibold">Perfil</th>
                <th className="px-6 py-4 text-center font-semibold">Turno</th>
                <th className="px-6 py-4 text-center font-semibold">Estado</th>
                <th className="px-6 py-4 text-center font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                      <span className="ml-3 text-gray-600">Cargando...</span>
                    </div>
                  </td>
                </tr>
              ) : datosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-gray-500">
                    No se encontraron resultados
                  </td>
                </tr>
              ) : (
                datosFiltrados.map((item, index) => (
                  <tr key={item.usuario_id} className={`hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="px-6 py-4 font-semibold text-gray-700">{item.usuario_id}</td>
                    <td className="px-6 py-4 text-gray-600">{item.dni}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {item.codigo}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {item.nombre} {item.ape_paterno} {item.ape_materno}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.login}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-mono font-bold">
                        {item.pin}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        item.perfil_id === 1 ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.perfil_id === 1 ? 'Admin' : 'Usuario'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-semibold">
                        Turno {item.turno_id}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.estado ? (
                        <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-500 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEditar(item)}
                          className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEliminar(item.usuario_id)}
                          className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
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
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">
                {editando ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              
              {/* Fila 1: DNI, Código */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">DNI *</label>
                  <input
                    type="text"
                    maxLength="8"
                    value={formData.dni}
                    onChange={(e) => setFormData({ ...formData, dni: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="12345678"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Código</label>
                  <input
                    type="text"
                    maxLength="10"
                    value={formData.codigo}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="USR001"
                  />
                </div>
              </div>

              {/* Fila 2: Nombre, Apellido Paterno, Apellido Materno */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Nombre *</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Juan Carlos"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Apellido Paterno *</label>
                  <input
                    type="text"
                    value={formData.ape_paterno}
                    onChange={(e) => setFormData({ ...formData, ape_paterno: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Pérez"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Apellido Materno</label>
                  <input
                    type="text"
                    value={formData.ape_materno}
                    onChange={(e) => setFormData({ ...formData, ape_materno: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="García"
                  />
                </div>
              </div>

              {/* Fila 3: Login, Contraseña, PIN */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Login *</label>
                  <input
                    type="text"
                    maxLength="20"
                    value={formData.login}
                    onChange={(e) => setFormData({ ...formData, login: e.target.value.toLowerCase() })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="jperez"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Contraseña *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      maxLength="50"
                      value={formData.clave}
                      onChange={(e) => setFormData({ ...formData, clave: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 pr-12"
                      placeholder="********"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">PIN (4 dígitos) *</label>
                  <input
                    type="text"
                    maxLength="4"
                    value={formData.pin}
                    onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-center text-2xl"
                    placeholder="1234"
                  />
                </div>
              </div>

              {/* Fila 4: Perfil, Turno, Estado */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Perfil</label>
                  <select
                    value={formData.perfil_id}
                    onChange={(e) => setFormData({ ...formData, perfil_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="1">Administrador</option>
                    <option value="2">Usuario</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Turno</label>
                  <select
                    value={formData.turno_id}
                    onChange={(e) => setFormData({ ...formData, turno_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="0">Sin turno</option>
                    <option value="1">Turno 1 - Mañana</option>
                    <option value="2">Turno 2 - Tarde</option>
                    <option value="3">Turno 3 - Noche</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-8">
                  <input
                    type="checkbox"
                    checked={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.checked })}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                  />
                  <label className="text-sm font-bold text-gray-700">Usuario Activo</label>
                </div>
              </div>

            </div>

            <div className="flex items-center justify-end gap-3 p-6 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowModal(false)}
                className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-lg transition-colors"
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
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsuariosList;