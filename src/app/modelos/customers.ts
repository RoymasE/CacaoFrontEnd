export interface Cliente {
  id: number;
  nombreEmpresa: string;
  paisDestino: string;
  personaContacto?: string;
  email: string;
  telefono?: string;
  direccionFiscal?: string;
  activo: boolean;
  fechaRegistro?: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  rol: string;
  nombreCompleto: string;
}
