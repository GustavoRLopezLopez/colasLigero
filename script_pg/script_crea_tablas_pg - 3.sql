----------------------------------------------------------------------------------------
-- SCRIPT CREA TABLAS NUEVA VERSION
----------------------------------------------------------------------------------------
/*

drop table if exists ticketTransacciones;
drop table if exists public.tickets;
drop table if exists public.transacciones;
drop table if exists ventanillas;
drop table if exists tiposVentanilla;
drop table if exists dispensadores;
DROP TABLE IF EXISTS ambientes;
drop table if exists atendedores;
drop table if exists estadosAtendedor;
drop table if exists estadosTicket;
drop table if exists oficina;
drop table if exists tiposTicket;
drop table if exists tiposAtencion;
drop table if exists tiposDocumento;

drop table if exists public.aux_clientes_info;
drop table if exists public.aux_clientes_psuministro;
drop table if exists public.usuarios;
drop table if exists public.modulos;
drop table if exists public.sesiones;


*/
----------------------------------------------------------------------------------------

--- CLIENTE
--- Tabla con informacion del cliente del negocio que el negocio quiere que se registre en el ticket(transaccional)
CREATE TABLE aux_clientes_info (
    dni		char(8) NOT NULL,
	info1	TEXT NOT NULL,	-- ultimo dia de pago
	info2	TEXT NOT NULL,	-- 
	info3	TEXT NOT NULL,	-- 
	info4	TEXT NOT NULL,	-- 
	info5	TEXT NOT NULL	-- 
	);

--- Tabla ralacion dni y codigo del cliente del negocio, sirve para validar si es cliente del negocio.
CREATE TABLE aux_clientes_pSuministro (
	dni				char(8) NOT NULL,
	codigo_cliente  VARCHAR(50) NOT NULL	
	);

--- USUARIO
CREATE TABLE usuarios (
    usuario_id                SMALLINT NOT NULL,
	turno_id                  SMALLINT DEFAULT 0,	
	perfil_id                 SMALLINT NOT NULL,
	dni                       CHAR(8) NOT NULL,
	codigo                    CHAR(10) DEFAULT '-',
    nombre                    TEXT NOT NULL,
	ape_paterno               TEXT NOT NULL,
    ape_materno               TEXT NOT NULL,   
    login                     VARCHAR(20) NOT NULL,
    clave                     VARCHAR(50) NOT NULL,
	pin  					  CHAR(4) NOT NULL,
    fecha_ingreso             TIMESTAMP,
    estado                    BOOLEAN NOT NULL DEFAULT TRUE,    
    CONSTRAINT usuario_pkey PRIMARY KEY (usuario_id)    
);

--- ATENDEDORES
CREATE  TABLE atendedores ( 
	id_usuario           SMALLINT      NULL,
	id_ventanilla        SMALLINT      NULL,
	fecha                TIMESTAMP     NOT NULL,	
	estadoatendedor_id   SMALLINT      NULL
 );

--- MODULOS
CREATE  TABLE modulos ( 
	modulo_id            SMALLINT      NOT NULL,
	nombre               varchar(50) NOT NULL,
	descripcion          varchar(100) NULL,
	CONSTRAINT modulo_pkey PRIMARY KEY (modulo_id)
 );

--- AMBIENTE
--- Ubicacion fisica dentro del local, p.e. [piso1, piso2]
CREATE TABLE ambientes (
    ambiente_id          	SMALLINT NOT NULL,
	nombre					VARCHAR(50) NOT NULL,
	descripcion             VARCHAR(100),
	estado               	BOOLEAN NOT NULL DEFAULT TRUE,  
	CONSTRAINT ambiente_pkey PRIMARY KEY (ambiente_id)
);

--- DISPENSADORES
CREATE TABLE dispensadores (
    dispensador_id   SMALLINT NOT NULL,
	ambiente_id      SMALLINT REFERENCES ambientes(ambiente_id),	
    nombre           VARCHAR(50) NOT NULL,
    descripcion      VARCHAR(100),
    puerto           VARCHAR(10) DEFAULT 0,
    velocidad        SMALLINT DEFAULT 0,
	estado           BOOLEAN NOT NULL DEFAULT TRUE,	
    CONSTRAINT dispensador_pkey PRIMARY KEY (dispensador_id)
);

--- ESTADO_TICKET
CREATE TABLE estadosTicket (
    estadoTicket_id     SMALLINT NOT NULL,
    nombre              VARCHAR(50) NOT NULL,
    descripcion         VARCHAR(100), 
    CONSTRAINT estadoTicket_pkey PRIMARY KEY (estadoTicket_id)
);

--- TIPO_ATENCION
CREATE TABLE tiposAtencion (
    tipoAtencion_id		SMALLINT NOT NULL,	
    nombre             	VARCHAR(50) NOT NULL,
    descripcion        	VARCHAR(100),
	orden				SMALLINT,
	estado      	    BOOLEAN NOT NULL DEFAULT TRUE,
    visible_es      	BOOLEAN NOT NULL DEFAULT TRUE,
	grupo_visual		SMALLINT NOT NULL DEFAULT 1,
	CONSTRAINT tipoAtencion_pkey PRIMARY KEY (tipoAtencion_id)
);


--- TIPO_TICKET
CREATE TABLE tiposTicket (
    tipoTicket_id           SMALLINT NOT NULL,
	tipoAtencion_id         SMALLINT NOT NULL REFERENCES tiposAtencion(tipoAtencion_id),
    nombre                  VARCHAR(50) NOT NULL,
	descripcion             VARCHAR(100),
    codigo_impresion        char(5),	
    codigo_tarjeta          TEXT,
    tiempo_optimo_atencion  SMALLINT,
    tiempo_optimo_espera    SMALLINT,    
    tiempo_demora_atencion  SMALLINT,    	
	orden					SMALLINT,
    estado                  BOOLEAN NOT NULL DEFAULT TRUE,
    visible_es              BOOLEAN NOT NULL DEFAULT TRUE,   
	CONSTRAINT tipoTicket_pkey PRIMARY KEY (tipoTicket_id)
);

--- TIPOS DE VENTANILLAS
--- [ATENDEDOR, OFICINA, CABINA]
CREATE  TABLE tiposVentanilla ( 
	tipoVentanilla_id    SMALLINT NOT NULL,
	nombre               VARCHAR(50) NOT NULL,
	Descripcion          VARCHAR(100) NULL,
	CONSTRAINT tipoVentanilla_pkey PRIMARY KEY (tipoVentanilla_id)
 );


CREATE  TABLE ventanillas ( 
	ventanilla_id        		SMALLINT NOT NULL,	
	tipoVentanilla_id           SMALLINT NOT NULL REFERENCES tiposVentanilla(tipoVentanilla_id),
	tipoAtencion_id				SMALLINT NOT NULL REFERENCES tiposAtencion(tipoAtencion_id),
	oficina_id           		SMALLINT NOT NULL,
	ambiente_id  		 		SMALLINT NOT NULL,	
	nombre               		VARCHAR(50) NOT NULL,
	nombre_tv            		VARCHAR(50),
	mac							VARCHAR(50),	
	Descripcion          		VARCHAR(100),	
	HoraInicioAten       		TIMESTAMP,
	HoraFinAten          		TIMESTAMP,
	PermiteDerivacion    		BOOLEAN NOT NULL DEFAULT FALSE,
	AceptaTickDerivados  		BOOLEAN NOT NULL DEFAULT FALSE,
	tiempo_minimo_espera 		BOOLEAN NOT NULL DEFAULT FALSE,
	tiempo_retardo_rellamada 	SMALLINT DEFAULT 1    NOT NULL,
	numero_max_rellamada 		SMALLINT DEFAULT 0    NOT NULL,
	estado               		BOOLEAN NOT NULL DEFAULT TRUE,
	CONSTRAINT ventanilla_pkey PRIMARY KEY (ventanilla_id)
 );


CREATE  TABLE estadosAtendedor ( 
	estadoAtendedor_id   SMALLINT NOT NULL,
	nombre               VARCHAR(50) NOT NULL,
	descripcion          VARCHAR(100) NULL,	
	CONSTRAINT estadoAtendedor_pkey PRIMARY KEY (estadoAtendedor_id)	
 );

CREATE  TABLE oficina ( 
	oficina_id 			 					SMALLINT NOT NULL,
	codigo               					VARCHAR(10) NOT NULL,
	nombre               					VARCHAR(50) NOT NULL,
	descripcion          					VARCHAR(100) NULL,	
	zona              						VARCHAR(50) NULL,	
	nombre_servidor      					VARCHAR NULL,
	ip_servidor          					VARCHAR(50) NULL,
	nombre_bd            					VARCHAR(50) NULL,
	horas_max_pReactivar					INTEGER DEFAULT 0
 );

CREATE  TABLE tiposDocumento ( 
	tipoDocumento_id    SMALLINT NOT NULL,
	nombre              VARCHAR(50) NOT NULL,
	descripcion         VARCHAR(255) NULL,
	CONSTRAINT tipoDocumento_pkey PRIMARY KEY (tipoDocumento_id)
 );

 
 CREATE  TABLE transacciones( 
	transaccion_id       SMALLINT,
	nombre               VARCHAR(100) NOT NULL,
	Descripcion          VARCHAR(200) NULL,
	tipoAtencion_id      SMALLINT     NOT NULL REFERENCES tiposAtencion(tipoatencion_id),
	orden                SMALLINT      NULL,
	CONSTRAINT transaccion_pkey PRIMARY KEY (transaccion_id)	
 );

--- TICKETTRANSACCIONES
CREATE  TABLE ticketTransacciones ( 
	ticket_id           INTEGER  NOT NULL,
	transaccion_id      INTEGER  NOT NULL REFERENCES transacciones(transaccion_id),
	fecha              	TIMESTAMP NOT NULL
 );

--- SESIONES
CREATE TABLE sesiones(
	sesion_id			INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	modulo_id			SMALLINT NOT NULL,
	usuario_id			SMALLINT NOT NULL,
	hora_inicio 		TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	hora_fin 			TIMESTAMP
);
 
 --- TICKET
CREATE TABLE tickets (
	ticket_id              	INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,    
	oficina_id             	SMALLINT NOT NULL,
	ambiente_id            	SMALLINT NOT NULL,
	dispensador_id         	SMALLINT NOT NULL REFERENCES dispensadores(dispensador_id),	
	ventanilla_id          	SMALLINT NOT NULL,
	usuario_id             	SMALLINT NOT NULL,
	tipoAtencion_id        	SMALLINT NOT NULL,
    tipoTicket_id          	SMALLINT NOT NULL REFERENCES tiposTicket(tipoticket_id),
	estadosTicket_id        SMALLINT NOT NULL,	
    ticket                 	VARCHAR(10) NOT NULL,	
	tipoDocumento_id		SMALLINT NOT NULL,	
	documento	          	VARCHAR(20),	
    nombre_cliente         	VARCHAR(100),
	codigo_cliente		   	VARCHAR(50), -- ruc, cod suministro
	fecha                  	TIMESTAMP NOT NULL,
    hora_emision           	TIMESTAMP,
    hora_asignacion        	TIMESTAMP,
    hora_inicio_atencion   	TIMESTAMP,
    hora_fin_atencion      	TIMESTAMP,	
    tipoRegistro			char(1),
	sesion_id_origen		SMALLINT REFERENCES sesiones(sesion_id)
);

