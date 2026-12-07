import { createPublicKey, type KeyObject } from 'node:crypto';
import { errors, jwtVerify } from 'jose';

// Verificación del JWT que la API presenta a este servicio. La API firma con su clave
// PRIVADA Ed25519 (que solo vive en su .env); aquí solo existe la PÚBLICA, que no sirve
// para firmar: si alguien roba este servidor no puede fabricar tokens.

export const EMISOR = 'ewinet-api';
export const AUDIENCIA = 'ewinet-a2-middleware';

export function clavePublicaDesdeEnv(valor: string): KeyObject {
  let pem = valor.trim().replace(/\\n/g, '\n');
  if (!pem.includes('-----BEGIN')) pem = Buffer.from(pem, 'base64').toString('utf8');
  const k = createPublicKey(pem);
  if (k.asymmetricKeyType !== 'ed25519') throw new Error('A2_JWT_PUBLIC_KEY debe ser una clave pública Ed25519');
  return k;
}

export type Veredicto = { ok: true; jti: string; sujeto: string } | { ok: false; motivo: string };

export function crearVerificador(clave: KeyObject | null) {
  return async (token: string): Promise<Veredicto> => {
    if (!clave) return { ok: false, motivo: 'sin clave pública configurada' };
    try {
      const { payload } = await jwtVerify(token, clave, { algorithms: ['EdDSA'], issuer: EMISOR, audience: AUDIENCIA, clockTolerance: 30 });
      if (typeof payload.jti !== 'string' || !payload.jti) return { ok: false, motivo: 'jwt sin jti' };
      return { ok: true, jti: payload.jti, sujeto: String(payload.sub ?? '') };
    } catch (e) {
      return { ok: false, motivo: e instanceof errors.JWTExpired ? 'jwt vencido' : 'jwt inválido' };
    }
  };
}
