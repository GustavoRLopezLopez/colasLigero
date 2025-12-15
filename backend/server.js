// server.js - SISTEMA DE COLAS V3.0
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de PostgreSQL - CAMBIA ESTOS DATOS
const pool = new Pool({
  user: 'admin_user',
  host: 'localhost',
  database: 'colas_db2',
  password: 'admin_pass', // <-- CAMBIAR
  port: 5432,
});

// Probar conexión
pool.connect((err, client, release) => {
  if (err) {
    return console.error('❌ Error al conectar a PostgreSQL:', err.stack);
  }
  console.log('✅ Conectado a PostgreSQL');
  release();
});

// ============================================
// ENDPOINTS API
// ============================================

// 0. LOGIN DISPENSADOR - Validar PIN y crear sesión
app.post('/api/login-dispensador', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { pin } = req.body;

    if (!pin || pin.length !== 4) {
      return res.status(400).json({ error: 'PIN debe tener 4 dígitos' });
    }

    await client.query('BEGIN');

    // Validar usuario
    const userQuery = `
      SELECT usuario_id, dni, codigo, nombre, ape_paterno, ape_materno, 
             turno_id, perfil_id, estado
      FROM usuarios
      WHERE pin = $1 AND estado = true
    `;

    const userResult = await client.query(userQuery, [pin]);

    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'PIN incorrecto o usuario inactivo' });
    }

    const usuario = userResult.rows[0];

    // Crear sesión
    const sesionQuery = `
      INSERT INTO sesiones (modulo_id, usuario_id, hora_inicio)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
      RETURNING sesion_id
    `;

    const sesionResult = await client.query(sesionQuery, [1, usuario.usuario_id]); // modulo_id = 1 (Dispensador)
    const sesion_id = sesionResult.rows[0].sesion_id;

    await client.query('COMMIT');

    console.log(`✅ Login exitoso: ${usuario.nombre} ${usuario.ape_paterno} (PIN: ${pin}) - Sesión: ${sesion_id}`);

    res.json({
      success: true,
      usuario: usuario,
      sesion_id: sesion_id,
      mensaje: `Bienvenido ${usuario.nombre} ${usuario.ape_paterno}`
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al validar el PIN' });
  } finally {
    client.release();
  }
});

// 0.1 LOGOUT DISPENSADOR - Cerrar sesión
app.post('/api/logout-dispensador', async (req, res) => {
  try {
    const { sesion_id } = req.body;

    if (!sesion_id) {
      return res.status(400).json({ error: 'sesion_id es requerido' });
    }

    const query = `
      UPDATE sesiones 
      SET hora_fin = CURRENT_TIMESTAMP
      WHERE sesion_id = $1 AND hora_fin IS NULL
    `;

    await pool.query(query, [sesion_id]);

    console.log(`✅ Sesión cerrada: ${sesion_id}`);

    res.json({ success: true, mensaje: 'Sesión cerrada correctamente' });

  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({ error: 'Error al cerrar sesión' });
  }
});

// 1. Obtener tipos de atención (visibles y activos)
app.get('/api/tipos-atencion', async (req, res) => {
  try {
    const query = `
      SELECT tipoatencion_id, nombre, descripcion, orden, visible_es, estado, grupo_visual
      FROM tiposatencion
      WHERE visible_es = TRUE 
        AND estado = TRUE
        AND nombre != 'Reactivar'
      ORDER BY orden, nombre
    `;

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tipos de atención' });
  }
});

// 2. Obtener tipos de ticket por tipo de atención
app.get('/api/tipos-ticket', async (req, res) => {
  try {
    const { tipo_atencion_id } = req.query;

    const query = `
      SELECT tipoticket_id, tipoatencion_id, nombre, codigo_impresion,
             descripcion, orden, estado, visible_es,
             CASE WHEN nombre ILIKE '%preferencial%' OR nombre ILIKE '%vip%' OR nombre ILIKE '%urgente%' 
                  THEN true ELSE false END as es_especial
      FROM tiposticket
      WHERE tipoatencion_id = $1 
        AND visible_es = TRUE 
        AND estado = TRUE
      ORDER BY orden, nombre
    `;

    const result = await pool.query(query, [tipo_atencion_id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tipos de ticket' });
  }
});

// 3. Generar ticket
app.post('/api/ticket/generar', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const {
      fecha, oficina_id, ambiente_id, dispensador_id,
      tipoTicket_id, tipoAtencion_id, estadosTicket_id,
      documento, nombre_cliente, codigo_cliente, hora_emision,
      tipoDocumento_id, sesion_id_origen
    } = req.body;

    // Obtener código de impresión para generar el número de ticket
    const codigoQuery = `
      SELECT codigo_impresion 
      FROM tiposticket 
      WHERE tipoticket_id = $1
    `;
    const codigoResult = await client.query(codigoQuery, [tipoTicket_id]);
    const codigo_impresion = codigoResult.rows[0].codigo_impresion;

    // Calcular el siguiente número secuencial del día por código
    const secuenciaQuery = `
      SELECT COALESCE(
        MAX(CAST(SUBSTRING(ticket FROM '\\d+$') AS INTEGER)), 0
      ) + 1 as siguiente_numero
      FROM tickets
      WHERE DATE(fecha) = DATE($1)
        AND ticket LIKE $2
        AND ambiente_id = $3
    `;

    const secuenciaResult = await client.query(secuenciaQuery, [
      fecha, 
      `${codigo_impresion}-%`,
      ambiente_id
    ]);
    const numero = secuenciaResult.rows[0].siguiente_numero;

    // Generar el ticket con formato: CODIGO-NNN (ej: R-001, P-025)
    const ticket = `${codigo_impresion}-${numero.toString().padStart(3, '0')}`;

    // Insertar el ticket
    const insertQuery = `
      INSERT INTO tickets (
        fecha, oficina_id, ambiente_id, dispensador_id,
        ventanilla_id, usuario_id, tipoatencion_id, tipoticket_id, estadosticket_id,
        ticket, tipodocumento_id, documento, nombre_cliente, codigo_cliente,
        hora_emision, hora_asignacion, hora_inicio_atencion, hora_fin_atencion,
        tiporegistro, sesion_id_origen
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
      ) RETURNING ticket_id
    `;

    const values = [
      fecha, oficina_id, ambiente_id, dispensador_id,
      0, 0, tipoAtencion_id, tipoTicket_id, estadosTicket_id || 1,
      ticket, tipoDocumento_id || 1, documento, nombre_cliente, codigo_cliente,
      hora_emision, null, null, null,
      'A', sesion_id_origen
    ];

    const result = await client.query(insertQuery, values);

    // Obtener información completa del ticket generado
    const ticketCompleto = await client.query(`
      SELECT t.*, tt.codigo_impresion, tt.nombre as tipo_ticket_nombre,
             ta.nombre as tipo_atencion_nombre
      FROM tickets t
      JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
      JOIN tiposatencion ta ON t.tipoatencion_id = ta.tipoatencion_id
      WHERE t.ticket_id = $1
    `, [result.rows[0].ticket_id]);

    await client.query('COMMIT');

    const ticketData = ticketCompleto.rows[0];

    console.log(`✅ Ticket generado: ${ticket} - Cliente: ${nombre_cliente}`);

    res.json({
      success: true,
      ticket: ticketData,
      numero_ticket: ticket
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al generar ticket:', error);
    res.status(500).json({ error: 'Error al generar ticket', detalle: error.message });
  } finally {
    client.release();
  }
});

// 4. Obtener tickets del día
app.get('/api/tickets/hoy', async (req, res) => {
  try {
    const { ambiente_id } = req.query;

    const query = `
      SELECT t.*, tt.codigo_impresion, tt.nombre as tipo_ticket_nombre,
             ta.nombre as tipo_atencion_nombre,
             et.nombre as estado_nombre
      FROM tickets t
      JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
      JOIN tiposatencion ta ON t.tipoatencion_id = ta.tipoatencion_id
      JOIN estadosticket et ON t.estadosticket_id = et.estadoticket_id
      WHERE DATE(t.fecha) = CURRENT_DATE
        ${ambiente_id ? 'AND t.ambiente_id = $1' : ''}
      ORDER BY t.ticket_id DESC
      LIMIT 50
    `;

    const result = ambiente_id
      ? await pool.query(query, [ambiente_id])
      : await pool.query(query);

    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tickets' });
  }
});

// 5. Obtener estadísticas del día
app.get('/api/estadisticas/hoy', async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_tickets,
        COUNT(CASE WHEN estadosticket_id = 1 THEN 1 END) as en_espera,
        COUNT(CASE WHEN estadosticket_id = 3 THEN 1 END) as en_atencion,
        COUNT(CASE WHEN estadosticket_id = 4 THEN 1 END) as atendidos,
        COUNT(CASE WHEN estadosticket_id = 5 THEN 1 END) as ausentes
      FROM tickets
      WHERE DATE(fecha) = CURRENT_DATE
    `;

    const result = await pool.query(query);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// 6. Validar cliente
app.post('/api/validar-cliente', async (req, res) => {
  try {
    const { dni, codigo_cliente } = req.body;

    const query = `
      SELECT dni, codigo_cliente
      FROM aux_clientes_psuministro
      WHERE dni = $1 OR codigo_cliente = $2
    `;

    const result = await pool.query(query, [dni, codigo_cliente]);

    if (result.rows.length > 0) {
      res.json({ valido: true, cliente: result.rows[0] });
    } else {
      res.json({ valido: false, mensaje: 'Cliente no encontrado en el sistema' });
    }

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al validar cliente' });
  }
});

// 7. Obtener sesión activa
app.get('/api/sesion/:sesion_id', async (req, res) => {
  try {
    const { sesion_id } = req.params;

    const query = `
      SELECT s.*, u.nombre, u.ape_paterno, u.ape_materno, m.nombre as modulo_nombre
      FROM sesiones s
      JOIN usuarios u ON s.usuario_id = u.usuario_id
      JOIN modulos m ON s.modulo_id = m.modulo_id
      WHERE s.sesion_id = $1
    `;

    const result = await pool.query(query, [sesion_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener sesión' });
  }
});



// ============================================
// LOGIN ADMINISTRADOR
// ============================================
app.post('/api/login-admin', async (req, res) => {
  try {
    const { login, clave } = req.body;

    if (!login || !clave) {
      return res.status(400).json({ error: 'Complete todos los campos' });
    }

    const query = `
      SELECT usuario_id, dni, codigo, nombre, ape_paterno, ape_materno, 
             turno_id, perfil_id, estado, login
      FROM usuarios
      WHERE login = $1 AND clave = $2 AND estado = true
    `;

    const result = await pool.query(query, [login, clave]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const usuario = result.rows[0];
    console.log(`✅ Login Admin: ${usuario.nombre} ${usuario.ape_paterno}`);

    res.json({ success: true, usuario: usuario });

  } catch (error) {
    console.error('Error en login admin:', error);
    res.status(500).json({ error: 'Error al validar credenciales' });
  }
});


// ============================================
// ENDPOINT DISPLAY - Agregar al server.js
// Colocar después de los endpoints de admin
// ============================================

// 14. DISPLAY - Obtener tickets para mostrar en pantalla

app.get('/api/display/tickets', async (req, res) => {
  try {
    const query = `
      SELECT 
        t.ticket_id,
        t.ticket,
        t.ventanilla_id,
        t.estadosticket_id,
        t.nombre_cliente,
        t.hora_emision,
        t.hora_asignacion,
        ta.nombre as tipo_atencion_nombre,
        tt.codigo_impresion,
        tt.nombre as tipo_ticket_nombre,
        et.nombre as estado_nombre
      FROM tickets t
      JOIN tiposatencion ta ON t.tipoatencion_id = ta.tipoatencion_id
      JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
      JOIN estadosticket et ON t.estadosticket_id = et.estadoticket_id
      WHERE DATE(t.fecha) = CURRENT_DATE
        AND t.estadosticket_id IN (1, 2)
      ORDER BY 
        CASE 
          WHEN t.estadosticket_id = 2 THEN 1
          WHEN t.estadosticket_id = 1 THEN 2
        END,
        t.hora_emision ASC
      LIMIT 50
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error en display:', error);
    res.status(500).json({ error: 'Error al obtener tickets para display' });
  }
});

// 15. DISPLAY - Obtener estadísticas del día
app.get('/api/display/stats', async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_tickets,
        COUNT(CASE WHEN estadosticket_id = 1 THEN 1 END) as en_espera,
        COUNT(CASE WHEN estadosticket_id = 2 THEN 1 END) as llamando,
        COUNT(CASE WHEN estadosticket_id = 3 THEN 1 END) as en_atencion,
        COUNT(CASE WHEN estadosticket_id = 4 THEN 1 END) as atendidos,
        COUNT(CASE WHEN estadosticket_id = 5 THEN 1 END) as ausentes
      FROM tickets
      WHERE DATE(fecha) = CURRENT_DATE
    `;
    
    const result = await pool.query(query);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// ============================================
// ENDPOINTS ATENDEDOR - Agregar al server.js
// Colocar después de los endpoints del display
// ============================================

// 16. ATENDEDOR - Llamar siguiente ticket (usa procedimiento almacenado)
app.post('/api/atendedor/llamar-ticket', async (req, res) => {
  try {
    const { ventanilla_id, usuario_id, tipo_atencion_id } = req.body;

    const query = `
      SELECT * FROM sp_llamar_siguiente_ticket($1, $2, $3)
    `;

    const result = await pool.query(query, [ventanilla_id, usuario_id, tipo_atencion_id]);
    
    if (result.rows.length === 0 || !result.rows[0].ticket_id) {
      return res.json({
        ticket_id: null,
        mensaje: result.rows[0]?.mensaje || 'No hay tickets en espera'
      });
    }

    console.log(`✅ Ticket llamado: ${result.rows[0].ticket} - Ventanilla: ${ventanilla_id}`);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al llamar ticket:', error);
    res.status(500).json({ error: 'Error al llamar ticket' });
  }
});

// 17. ATENDEDOR - Iniciar atención
app.post('/api/atendedor/iniciar-atencion', async (req, res) => {
  try {
    const { ticket_id } = req.body;

    const query = `
      UPDATE tickets
      SET estadosticket_id = 3,
          hora_inicio_atencion = CURRENT_TIMESTAMP
      WHERE ticket_id = $1
      RETURNING ticket_id, ticket
    `;

    const result = await pool.query(query, [ticket_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket no encontrado' });
    }

    console.log(`✅ Atención iniciada: ${result.rows[0].ticket}`);
    res.json({ success: true, ticket: result.rows[0] });
  } catch (error) {
    console.error('Error al iniciar atención:', error);
    res.status(500).json({ error: 'Error al iniciar atención' });
  }
});

// 18. ATENDEDOR - Finalizar atención
app.post('/api/atendedor/finalizar-atencion', async (req, res) => {
  try {
    const { ticket_id } = req.body;

    const query = `
      UPDATE tickets
      SET estadosticket_id = 4,
          hora_fin_atencion = CURRENT_TIMESTAMP
      WHERE ticket_id = $1
      RETURNING ticket_id, ticket
    `;

    const result = await pool.query(query, [ticket_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket no encontrado' });
    }

    console.log(`✅ Atención finalizada: ${result.rows[0].ticket}`);
    res.json({ success: true, ticket: result.rows[0] });
  } catch (error) {
    console.error('Error al finalizar atención:', error);
    res.status(500).json({ error: 'Error al finalizar atención' });
  }
});

// 19. ATENDEDOR - Derivar ticket
app.post('/api/atendedor/derivar-ticket', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { ticket_id } = req.body;

    // Obtener datos del ticket original
    const ticketOriginal = await client.query(`
      SELECT * FROM tickets WHERE ticket_id = $1
    `, [ticket_id]);

    if (ticketOriginal.rows.length === 0) {
      throw new Error('Ticket no encontrado');
    }

    const original = ticketOriginal.rows[0];

    // Cerrar ticket original (marcarlo como derivado pero finalizado)
    await client.query(`
      UPDATE tickets
      SET estadosticket_id = 4,
          hora_fin_atencion = CURRENT_TIMESTAMP
      WHERE ticket_id = $1
    `, [ticket_id]);

    // Calcular siguiente número para el nuevo ticket derivado
    const ordenQuery = `
      SELECT COALESCE(
        MAX(CAST(SUBSTRING(ticket FROM '\\d+$') AS INTEGER)), 0
      ) + 1 as siguiente_numero
      FROM tickets
      WHERE DATE(fecha) = CURRENT_DATE
        AND ambiente_id = $1
        AND ticket LIKE $2
    `;

    const codigo = original.ticket.split('-')[0];
    const ordenResult = await client.query(ordenQuery, [
      original.ambiente_id,
      `${codigo}-%`
    ]);

    const nuevoNumero = ordenResult.rows[0].siguiente_numero;
    const nuevoTicket = `${codigo}-${String(nuevoNumero).padStart(3, '0')}`;

    // Crear nuevo ticket con los mismos datos
    const insertQuery = `
      INSERT INTO tickets (
        oficina_id, ambiente_id, dispensador_id, ventanilla_id, usuario_id,
        tipoatencion_id, tipoticket_id, estadosticket_id, ticket,
        fecha, tipodocumento_id, documento, nombre_cliente, codigo_cliente,
        hora_emision, hora_asignacion, hora_inicio_atencion, hora_fin_atencion,
        tiporegistro, sesion_id_origen
      ) VALUES (
        $1, $2, $3, 0, 0,
        $4, $5, 1, $6,
        CURRENT_TIMESTAMP, $7, $8, $9, $10,
        CURRENT_TIMESTAMP, NULL, NULL, NULL,
        'D', NULL
      ) RETURNING ticket_id, ticket
    `;

    const result = await client.query(insertQuery, [
      original.oficina_id,
      original.ambiente_id,
      original.dispensador_id,
      original.tipoatencion_id,
      original.tipoticket_id,
      nuevoTicket,
      original.tipodocumento_id,
      original.documento,
      original.nombre_cliente,
      original.codigo_cliente
    ]);

    await client.query('COMMIT');

    console.log(`✅ Ticket derivado: ${original.ticket} → ${nuevoTicket}`);
    res.json({
      success: true,
      ticket_original: original.ticket,
      nuevo_ticket: nuevoTicket,
      nuevo_ticket_id: result.rows[0].ticket_id
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al derivar ticket:', error);
    res.status(500).json({ error: error.message || 'Error al derivar ticket' });
  } finally {
    client.release();
  }
});

// 20. ATENDEDOR - Marcar cliente ausente
app.post('/api/atendedor/marcar-ausente', async (req, res) => {
  try {
    const { ticket_id } = req.body;

    const query = `
      UPDATE tickets
      SET estadosticket_id = 5
      WHERE ticket_id = $1
      RETURNING ticket_id, ticket
    `;

    const result = await pool.query(query, [ticket_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket no encontrado' });
    }

    console.log(`✅ Cliente ausente: ${result.rows[0].ticket}`);
    res.json({ success: true, ticket: result.rows[0] });
  } catch (error) {
    console.error('Error al marcar ausente:', error);
    res.status(500).json({ error: 'Error al marcar ausente' });
  }
});

// 21. ATENDEDOR - Obtener tickets en espera por tipo de atención
app.get('/api/atendedor/tickets-espera', async (req, res) => {
  try {
    const { tipo_atencion_id } = req.query;

    const query = `
      SELECT 
        t.ticket_id,
        t.ticket,
        t.nombre_cliente,
        t.codigo_cliente,
        t.hora_emision,
        t.tiporegistro,
        ta.nombre as tipo_atencion_nombre,
        tt.nombre as tipo_ticket_nombre
      FROM tickets t
      JOIN tiposatencion ta ON t.tipoatencion_id = ta.tipoatencion_id
      JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
      WHERE DATE(t.fecha) = CURRENT_DATE
        AND t.tipoatencion_id = $1
        AND t.estadosticket_id = 1
      ORDER BY 
        CASE WHEN t.tiporegistro = 'D' THEN 1 ELSE 2 END,
        CASE WHEN tt.nombre ILIKE '%preferencial%' OR tt.nombre ILIKE '%vip%' THEN 1 ELSE 2 END,
        t.hora_emision ASC
      LIMIT 20
    `;

    const result = await pool.query(query, [tipo_atencion_id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tickets en espera' });
  }
});

// ============================================
// CRUD USUARIOS - Agregar al server.js
// Colocar DESPUÉS del endpoint de login-admin
// ============================================

// 12. CRUD USUARIOS

// Listar todos los usuarios
app.get('/api/admin/usuarios', async (req, res) => {
  try {
    const query = `
      SELECT usuario_id, turno_id, perfil_id, dni, codigo, nombre, 
             ape_paterno, ape_materno, login, clave, pin, 
             fecha_ingreso, estado
      FROM usuarios
      ORDER BY usuario_id
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// Obtener un usuario por ID
app.get('/api/admin/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT * FROM usuarios WHERE usuario_id = $1
    `;
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
});

// Crear nuevo usuario
app.post('/api/admin/usuarios', async (req, res) => {
  try {
    const {
      turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno,
      login, clave, pin, estado
    } = req.body;

    // Validar DNI único
    const checkDni = await pool.query('SELECT usuario_id FROM usuarios WHERE dni = $1', [dni]);
    if (checkDni.rows.length > 0) {
      return res.status(400).json({ error: 'El DNI ya está registrado' });
    }

    // Validar login único
    const checkLogin = await pool.query('SELECT usuario_id FROM usuarios WHERE login = $1', [login]);
    if (checkLogin.rows.length > 0) {
      return res.status(400).json({ error: 'El login ya está registrado' });
    }

    // Validar PIN único
    const checkPin = await pool.query('SELECT usuario_id FROM usuarios WHERE pin = $1', [pin]);
    if (checkPin.rows.length > 0) {
      return res.status(400).json({ error: 'El PIN ya está registrado' });
    }

    const query = `
      INSERT INTO usuarios (
        usuario_id, turno_id, perfil_id, dni, codigo, nombre, 
        ape_paterno, ape_materno, login, clave, pin, 
        fecha_ingreso, estado
      ) VALUES (
        (SELECT COALESCE(MAX(usuario_id), 0) + 1 FROM usuarios),
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, $11
      )
      RETURNING *
    `;

    const result = await pool.query(query, [
      turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno,
      login, clave, pin, estado
    ]);

    console.log(`✅ Usuario creado: ${nombre} ${ape_paterno} (Login: ${login})`);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
});

// Actualizar usuario
app.put('/api/admin/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno,
      login, clave, pin, estado
    } = req.body;

    // Validar DNI único (excepto el mismo usuario)
    const checkDni = await pool.query(
      'SELECT usuario_id FROM usuarios WHERE dni = $1 AND usuario_id != $2',
      [dni, id]
    );
    if (checkDni.rows.length > 0) {
      return res.status(400).json({ error: 'El DNI ya está registrado por otro usuario' });
    }

    // Validar login único (excepto el mismo usuario)
    const checkLogin = await pool.query(
      'SELECT usuario_id FROM usuarios WHERE login = $1 AND usuario_id != $2',
      [login, id]
    );
    if (checkLogin.rows.length > 0) {
      return res.status(400).json({ error: 'El login ya está registrado por otro usuario' });
    }

    // Validar PIN único (excepto el mismo usuario)
    const checkPin = await pool.query(
      'SELECT usuario_id FROM usuarios WHERE pin = $1 AND usuario_id != $2',
      [pin, id]
    );
    if (checkPin.rows.length > 0) {
      return res.status(400).json({ error: 'El PIN ya está registrado por otro usuario' });
    }

    const query = `
      UPDATE usuarios
      SET turno_id = $1, perfil_id = $2, dni = $3, codigo = $4,
          nombre = $5, ape_paterno = $6, ape_materno = $7,
          login = $8, clave = $9, pin = $10, estado = $11
      WHERE usuario_id = $12
      RETURNING *
    `;

    const result = await pool.query(query, [
      turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno,
      login, clave, pin, estado, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    console.log(`✅ Usuario actualizado: ${nombre} ${ape_paterno} (ID: ${id})`);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// Eliminar usuario
app.delete('/api/admin/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el usuario tiene tickets asociados
    const checkTickets = await pool.query(
      'SELECT COUNT(*) as total FROM tickets WHERE usuario_id = $1',
      [id]
    );

    if (parseInt(checkTickets.rows[0].total) > 0) {
      return res.status(400).json({ 
        error: 'No se puede eliminar. El usuario tiene tickets asociados.' 
      });
    }

    // Verificar si el usuario tiene sesiones
    const checkSesiones = await pool.query(
      'SELECT COUNT(*) as total FROM sesiones WHERE usuario_id = $1',
      [id]
    );

    if (parseInt(checkSesiones.rows[0].total) > 0) {
      return res.status(400).json({ 
        error: 'No se puede eliminar. El usuario tiene sesiones registradas.' 
      });
    }

    const query = `DELETE FROM usuarios WHERE usuario_id = $1 RETURNING usuario_id`;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    console.log(`✅ Usuario eliminado: ID ${id}`);
    res.json({ success: true, mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ 
      error: 'Error al eliminar usuario. Puede tener registros relacionados.' 
    });
  }
});


// ============================================
// CRUD TIPOS DE ATENCIÓN - Agregar al server.js
// Colocar DESPUÉS de los endpoints de usuarios
// ============================================

// 13. CRUD TIPOS DE ATENCIÓN (Solo lectura y edición)

// Listar todos los tipos de atención
app.get('/api/admin/tipos-atencion', async (req, res) => {
  try {
    const query = `
      SELECT tipoatencion_id, nombre, descripcion, orden, 
             estado, visible_es, grupo_visual
      FROM tiposatencion
      ORDER BY orden, nombre
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tipos de atención' });
  }
});

// Obtener un tipo de atención por ID
app.get('/api/admin/tipos-atencion/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT * FROM tiposatencion WHERE tipoatencion_id = $1
    `;
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tipo de atención no encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener tipo de atención' });
  }
});

// Actualizar tipo de atención (SOLO orden, visible_es y grupo_visual)
app.put('/api/admin/tipos-atencion/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { orden, visible_es, grupo_visual } = req.body;

    // Validar que solo se estén enviando los campos permitidos
    if (orden === undefined || visible_es === undefined || grupo_visual === undefined) {
      return res.status(400).json({ 
        error: 'Debe enviar orden, visible_es y grupo_visual' 
      });
    }

    // Validar valores
    if (orden < 1 || orden > 99) {
      return res.status(400).json({ error: 'El orden debe estar entre 1 y 99' });
    }

    if (![1, 2].includes(grupo_visual)) {
      return res.status(400).json({ error: 'El grupo visual debe ser 1 o 2' });
    }

    const query = `
      UPDATE tiposatencion
      SET orden = $1, visible_es = $2, grupo_visual = $3
      WHERE tipoatencion_id = $4
      RETURNING *
    `;

    const result = await pool.query(query, [orden, visible_es, grupo_visual, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tipo de atención no encontrado' });
    }

    console.log(`✅ Tipo de atención actualizado: ${result.rows[0].nombre} (Orden: ${orden}, Visible: ${visible_es}, Grupo: ${grupo_visual})`);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar tipo de atención:', error);
    res.status(500).json({ error: 'Error al actualizar tipo de atención' });
  }
});

// Obtener estadísticas de tipos de atención
app.get('/api/admin/tipos-atencion-stats', async (req, res) => {
  try {
    const query = `
      SELECT 
        ta.tipoatencion_id,
        ta.nombre,
        ta.visible_es,
        ta.grupo_visual,
        COUNT(tt.tipoticket_id) as total_tipos_ticket,
        COUNT(CASE WHEN tt.visible_es = true THEN 1 END) as tipos_ticket_visibles
      FROM tiposatencion ta
      LEFT JOIN tiposticket tt ON ta.tipoatencion_id = tt.tipoatencion_id
      GROUP BY ta.tipoatencion_id, ta.nombre, ta.visible_es, ta.grupo_visual
      ORDER BY ta.orden
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});




// ============================================

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({
    mensaje: '✅ API del Sistema de Colas funcionando',
    version: '3.0',
    fecha: new Date().toISOString(),
    endpoints: [
      'POST /api/login-dispensador',
      'POST /api/logout-dispensador',
      'GET  /api/tipos-atencion',
      'GET  /api/tipos-ticket?tipo_atencion_id=X',
      'POST /api/ticket/generar',
      'GET  /api/tickets/hoy',
      'GET  /api/estadisticas/hoy',
      'POST /api/validar-cliente',
      'GET  /api/sesion/:sesion_id'
    ]
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║   🚀 SISTEMA DE COLAS - API v3.0                         ║
║   ✅ Servidor corriendo en http://localhost:${PORT}        ║
╚═══════════════════════════════════════════════════════════╝

📋 Endpoints disponibles:
   POST http://localhost:${PORT}/api/login-dispensador
   POST http://localhost:${PORT}/api/logout-dispensador
   GET  http://localhost:${PORT}/api/tipos-atencion
   GET  http://localhost:${PORT}/api/tipos-ticket
   POST http://localhost:${PORT}/api/ticket/generar
   GET  http://localhost:${PORT}/api/tickets/hoy
   GET  http://localhost:${PORT}/api/estadisticas/hoy
  `);
});