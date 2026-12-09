export const ENDPOINTS_AUTENTICACION = [
  'autenticacion/inicio-sesion',
  'autenticacion/renovar-acceso',
  'autenticacion/cerrar-sesion',
];

export function esEndpointDeAutenticacion(url: string): boolean {
  const normalized = url.toLowerCase();
  return ENDPOINTS_AUTENTICACION.some((endpoint) => normalized.includes(endpoint));
}
