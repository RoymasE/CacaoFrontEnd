import { AppRole, PageKey } from '../../Servicios/roles';

export interface CampoOperacion {
  key: string;
  label: string;
  type?: 'text' | 'password' | 'number' | 'date' | 'email' | 'textarea' | 'checkbox' | 'select';
  required?: boolean;
  options?: string[];
  optionsPath?: string;
  optionLabelKeys?: string[];
}

export interface OperacionConfig {
  title: string;
  description: string;
  listPath: string;
  listPathByRole?: Partial<Record<AppRole, string>>;
  createPath?: string;
  updatePath?: string;
  editable?: boolean;
  fields?: CampoOperacion[];
  columns: { key: string; label: string }[];
  rowAction?: 'confirmar-pedido' | 'estado-cajon' | 'estado-proveedor' | 'estado-usuario' | 'estado-empleado';
  emptyText?: string;
}

export const OPERACIONES: Partial<Record<PageKey, OperacionConfig>> = {
  catalogo: {
    title: 'Catálogo general de lotes',
    description: 'Consulta el avance y el estado de los lotes registrados en planta.',
    listPath: '/cosecha/lotes',
    columns: [
      { key: 'codigoLote', label: 'Código' }, { key: 'variedad', label: 'Variedad' },
      { key: 'pesoBabaKg', label: 'Peso baba (kg)' }, { key: 'estado', label: 'Estado' },
    ],
  },
  areas: {
    title: 'Áreas de planta', description: 'Consulta y registra áreas operativas.',
    listPath: '/areas', createPath: '/areas',
    fields: [
      { key: 'nombre', label: 'Nombre del área', required: true },
      { key: 'descripcion', label: 'Descripción', type: 'textarea' },
      { key: 'responsable', label: 'Responsable' },
    ],
    columns: [{ key: 'nombre', label: 'Área' }, { key: 'descripcion', label: 'Descripción' }, { key: 'responsable', label: 'Responsable' }],
  },
  proveedores: {
    title: 'Proveedores de acopio', description: 'Administra agricultores, parcelas y contratos comunales.',
    listPath: '/proveedores', createPath: '/proveedores', updatePath: '/proveedores', editable: true, rowAction: 'estado-proveedor',
    fields: [
      { key: 'nombreCompleto', label: 'Agricultor o asociación', required: true },
      { key: 'dniRuc', label: 'DNI o RUC', required: true },
      { key: 'comunidadSector', label: 'Comunidad o sector', required: true },
      { key: 'parcelaOrigen', label: 'Parcela de origen' },
      { key: 'codigoContratoComunal', label: 'Código de contrato' },
      { key: 'telefono', label: 'Teléfono' },
      { key: 'hectareas', label: 'Hectáreas', type: 'number' },
    ],
    columns: [
      { key: 'nombreCompleto', label: 'Proveedor' }, { key: 'dniRuc', label: 'DNI/RUC' },
      { key: 'comunidadSector', label: 'Comunidad' }, { key: 'parcelaOrigen', label: 'Parcela' },
      { key: 'activo', label: 'Activo' },
    ],
  },
  cajones: {
    title: 'Cajones de fermentación', description: 'Administra cajones de madera y consulta su disponibilidad. El código de cada cajón se genera automáticamente.',
    listPath: '/cajones',
    listPathByRole: { ACOPIADOR: '/cajones/disponibles' },
    createPath: '/cajones', rowAction: 'estado-cajon',
    fields: [
      { key: 'capacidadKg', label: 'Capacidad (kg)', type: 'number', required: true },
      { key: 'tipoMadera', label: 'Tipo de madera' },
    ],
    columns: [
      { key: 'codigoCajon', label: 'Código' }, { key: 'capacidadKg', label: 'Capacidad (kg)' },
      { key: 'tipoMadera', label: 'Madera' }, { key: 'estado', label: 'Estado' },
    ],
  },
  cosecha: {
    title: 'Recepción de cosecha', description: 'Registra cacao en baba y abre su lote de trazabilidad. El código del lote se genera automáticamente.',
    listPath: '/cosecha/lotes', createPath: '/cosecha/lotes',
    fields: [
      { key: 'fechaCosecha', label: 'Fecha de cosecha', type: 'date', required: true },
      { key: 'fechaRecepcion', label: 'Fecha de recepción', type: 'date', required: true },
      { key: 'proveedorId', label: 'Proveedor', type: 'number', optionsPath: '/proveedores?soloActivos=true', optionLabelKeys: ['nombreCompleto', 'comunidadSector', 'dniRuc'], required: true },
      { key: 'cajonId', label: 'Cajón disponible', type: 'number', optionsPath: '/cajones/disponibles', optionLabelKeys: ['codigoCajon', 'capacidadKg', 'estado'], required: true },
      { key: 'variedad', label: 'Variedad de cacao', required: true },
      { key: 'pesoBabaKg', label: 'Peso en baba (kg)', type: 'number', required: true },
      { key: 'observaciones', label: 'Observaciones', type: 'textarea' },
    ],
    columns: [
      { key: 'codigoLote', label: 'Lote' }, { key: 'variedad', label: 'Variedad' },
      { key: 'pesoBabaKg', label: 'Peso baba (kg)' }, { key: 'estado', label: 'Estado' },
    ],
  },
  fermentacion: {
    title: 'Monitoreo de fermentación', description: 'Registra controles diarios, temperatura y volteos por lote.',
    listPath: '/fermentacion/alertas', createPath: '/fermentacion/monitoreo',
    fields: [
      { key: 'loteId', label: 'Lote', type: 'number', optionsPath: '/cosecha/lotes', optionLabelKeys: ['codigoLote', 'variedad', 'estado'], required: true },
      { key: 'diaNumero', label: 'Día de fermentación (1–6)', type: 'number', required: true },
      { key: 'fechaRegistro', label: 'Fecha del control', type: 'date', required: true },
      { key: 'temperaturaCelsius', label: 'Temperatura (°C)', type: 'number', required: true },
      { key: 'volteoRealizado', label: 'Se realizó el volteo', type: 'checkbox' },
      { key: 'observaciones', label: 'Observaciones', type: 'textarea' },
    ],
    columns: [
      { key: 'lote', label: 'Lote' }, { key: 'diaNumero', label: 'Día' },
      { key: 'temperaturaCelsius', label: 'Temperatura (°C)' }, { key: 'alertaTemperatura', label: 'Alerta' },
      { key: 'fechaRegistro', label: 'Fecha' },
    ],
    emptyText: 'No hay alertas de temperatura activas.',
  },
  secado: {
    title: 'Control de secado', description: 'Registra humedad y peso seco después de completar la fermentación.',
    listPath: '/secado', createPath: '/secado/control',
    fields: [
      { key: 'loteId', label: 'Lote', type: 'number', optionsPath: '/cosecha/lotes', optionLabelKeys: ['codigoLote', 'variedad', 'estado'], required: true },
      { key: 'fechaInicio', label: 'Inicio del secado', type: 'date', required: true },
      { key: 'fechaFin', label: 'Fin del secado', type: 'date' },
      { key: 'humedadPorcentaje', label: 'Humedad (%)', type: 'number', required: true },
      { key: 'pesoSecoKg', label: 'Peso seco (kg)', type: 'number', required: true },
      { key: 'diasSecado', label: 'Días de secado', type: 'number' },
      { key: 'observaciones', label: 'Observaciones', type: 'textarea' },
    ],
    columns: [
      { key: 'lote', label: 'Lote' }, { key: 'humedadPorcentaje', label: 'Humedad (%)' },
      { key: 'pesoSecoKg', label: 'Peso seco (kg)' }, { key: 'diasSecado', label: 'Días' },
    ],
  },
  granos: {
    title: 'Granos secos · Sección 1', description: 'Registra peso, calidad y stock de granos secos.',
    listPath: '/pesajes/seccion-1-granos', createPath: '/pesajes/seccion-1-granos',
    fields: [
      { key: 'loteId', label: 'Lote', type: 'number', optionsPath: '/cosecha/lotes', optionLabelKeys: ['codigoLote', 'variedad', 'estado'], required: true },
      { key: 'fechaPesaje', label: 'Fecha de pesaje', type: 'date', required: true },
      { key: 'pesoGranosKg', label: 'Peso de granos (kg)', type: 'number', required: true },
      { key: 'calidadGrado', label: 'Grado de calidad', required: true },
      { key: 'observaciones', label: 'Observaciones', type: 'textarea' },
    ],
    columns: [
      { key: 'lote', label: 'Lote' }, { key: 'pesoGranosKg', label: 'Peso (kg)' },
      { key: 'pesoToneladas', label: 'Toneladas' }, { key: 'sacos60kg', label: 'Sacos de 60 kg' },
      { key: 'stockDisponibleKg', label: 'Stock (kg)' },
    ],
  },
  derivados: {
    title: 'Polvo y manteca · Sección 2', description: 'Registra molienda y rendimiento de cacao en polvo, manteca y cascarilla.',
    listPath: '/pesajes/seccion-2-polvo', createPath: '/pesajes/seccion-2-polvo',
    fields: [
      { key: 'loteOrigenId', label: 'Lote de origen', type: 'number', optionsPath: '/cosecha/lotes', optionLabelKeys: ['codigoLote', 'variedad', 'estado'], required: true },
      { key: 'fechaProcesamiento', label: 'Fecha de procesamiento', type: 'date', required: true },
      { key: 'pesoMateriaPrimaKg', label: 'Materia prima (kg)', type: 'number', required: true },
      { key: 'pesoPolvoCacaoKg', label: 'Polvo de cacao (kg)', type: 'number', required: true },
      { key: 'pesoMantecaCacaoKg', label: 'Manteca (kg)', type: 'number', required: true },
      { key: 'pesoCascarillaMermaKg', label: 'Cascarilla / merma (kg)', type: 'number', required: true },
      { key: 'observaciones', label: 'Observaciones', type: 'textarea' },
    ],
    columns: [
      { key: 'loteOrigen', label: 'Lote de origen' }, { key: 'pesoMateriaPrimaKg', label: 'Materia prima (kg)' },
      { key: 'pesoPolvoCacaoKg', label: 'Polvo (kg)' }, { key: 'pesoMantecaCacaoKg', label: 'Manteca (kg)' },
      { key: 'pesoCascarillaMermaKg', label: 'Merma (kg)' },
    ],
  },
  pedidos: {
    title: 'Pedidos y ventas', description: 'Registra pedidos internacionales y confirma pedidos pendientes según stock. El número de pedido se genera automáticamente.',
    listPath: '/pedidos', createPath: '/pedidos', rowAction: 'confirmar-pedido',
    fields: [
      { key: 'clienteId', label: 'Cliente', type: 'number', optionsPath: '/clientes?soloActivos=true', optionLabelKeys: ['nombreEmpresa', 'paisDestino', 'email'], required: true },
      { key: 'fechaPedido', label: 'Fecha del pedido', type: 'date', required: true },
      { key: 'seccionProducto', label: 'Producto', type: 'select', options: ['SECCION_1_GRANOS', 'SECCION_2_POLVO'], required: true },
      { key: 'cantidadKg', label: 'Cantidad (kg)', type: 'number', required: true },
      { key: 'precioUnitarioUsd', label: 'Precio unitario (USD)', type: 'number', required: true },
      { key: 'destinoFinal', label: 'Destino final' },
      { key: 'notas', label: 'Notas', type: 'textarea' },
    ],
    columns: [
      { key: 'numeroPedido', label: 'Pedido' }, { key: 'cliente', label: 'Cliente' },
      { key: 'seccionProducto', label: 'Producto' }, { key: 'cantidadKg', label: 'Cantidad (kg)' },
      { key: 'totalUsd', label: 'Total (USD)' }, { key: 'estadoPedido', label: 'Estado' },
    ],
  },
  packing: {
    title: 'Despachos · Packing List', description: 'Genera la lista de empaque para el despacho marítimo de un pedido. El código se genera automáticamente.',
    listPath: '/packing-list', createPath: '/packing-list',
    fields: [
      { key: 'pedidoId', label: 'Pedido', type: 'number', optionsPath: '/pedidos', optionLabelKeys: ['numeroPedido', 'cliente.nombreEmpresa', 'estadoPedido'], required: true },
      { key: 'fechaDespacho', label: 'Fecha de despacho', type: 'date', required: true },
      { key: 'puertoOrigen', label: 'Puerto de origen', required: true },
      { key: 'puertoDestino', label: 'Puerto de destino', required: true },
      { key: 'navieraBuque', label: 'Naviera / buque', required: true },
      { key: 'numeroContenedor', label: 'Número de contenedor', required: true },
      { key: 'precintoAduanero', label: 'Precinto aduanero', required: true },
      { key: 'totalSacosYute', label: 'Total de sacos de yute', type: 'number', required: true },
      { key: 'pesoNetoKg', label: 'Peso neto (kg)', type: 'number', required: true },
      { key: 'pesoBrutoKg', label: 'Peso bruto (kg)', type: 'number', required: true },
    ],
    columns: [
      { key: 'codigoPackingList', label: 'Código' }, { key: 'pedido', label: 'Pedido' },
      { key: 'fechaDespacho', label: 'Fecha' }, { key: 'puertoDestino', label: 'Destino' },
      { key: 'numeroContenedor', label: 'Contenedor' }, { key: 'pesoNetoKg', label: 'Neto (kg)' },
    ],
  },
  balance: {
    title: 'Balance integral de masas', description: 'Consulta el balance de cacao cosechado, procesado, exportado y perdido.',
    listPath: '/balance/integral',
    columns: [
      { key: 'totalCosechadoBabaKg', label: 'Cosechado en baba (kg)' },
      { key: 'totalGranosSecosKg', label: 'Granos secos (kg)' },
      { key: 'totalMateriaPrimaProcesadaKg', label: 'Materia prima procesada (kg)' },
      { key: 'totalPolvoCacaoProcesadoKg', label: 'Polvo procesado (kg)' },
      { key: 'totalMantecaProcesadaKg', label: 'Manteca procesada (kg)' },
      { key: 'totalExportadoKg', label: 'Exportado (kg)' },
      { key: 'totalMermasPerdidasKg', label: 'Mermas / pérdidas (kg)' },
      { key: 'porcentajeRendimiento', label: 'Rendimiento (%)' },
      { key: 'ecuacionFisicaVerificacion', label: 'Verificación física' },
    ],
  },
  usuarios: {
    title: 'Usuarios y roles', description: 'Registra cuentas internas; solo Admin y Gerente pueden gestionar este módulo.',
    listPath: '/usuarios', createPath: '/auth/register', updatePath: '/usuarios', editable: true, rowAction: 'estado-usuario',
    fields: [
      { key: 'username', label: 'Usuario', required: true },
      { key: 'password', label: 'Contraseña (déjala vacía para conservarla)', type: 'password', required: true },
      { key: 'nombre', label: 'Nombres', required: true },
      { key: 'apellido', label: 'Apellidos', required: true },
      { key: 'email', label: 'Correo', type: 'email', required: true },
      { key: 'rol', label: 'Rol', type: 'select', options: ['ADMIN', 'GERENTE', 'JEFE_PLANTA', 'ACOPIADOR', 'VENDEDOR', 'SUPERVISOR_CALIDAD'], required: true },
    ],
    columns: [
      { key: 'username', label: 'Usuario' }, { key: 'nombre', label: 'Nombre' },
      { key: 'apellido', label: 'Apellido' }, { key: 'email', label: 'Correo' },
      { key: 'rol', label: 'Rol' }, { key: 'activo', label: 'Activo' },
    ],
  },
  empleados: {
    title: 'Empleados de planta', description: 'Registra y administra al personal operativo de la empresa.',
    listPath: '/empleados', createPath: '/empleados', updatePath: '/empleados', editable: true, rowAction: 'estado-empleado',
    fields: [
      { key: 'nombres', label: 'Nombres', required: true }, { key: 'apellidos', label: 'Apellidos', required: true },
      { key: 'documento', label: 'Documento', required: true }, { key: 'cargo', label: 'Cargo', required: true },
      { key: 'email', label: 'Correo', type: 'email' }, { key: 'telefono', label: 'Teléfono' },
      { key: 'fechaIngreso', label: 'Fecha de ingreso', type: 'date' },
    ],
    columns: [
      { key: 'nombres', label: 'Nombres' }, { key: 'apellidos', label: 'Apellidos' },
      { key: 'documento', label: 'Documento' }, { key: 'cargo', label: 'Cargo' }, { key: 'activo', label: 'Activo' },
    ],
  },
};
