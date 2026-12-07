import { generateKeyPairSync } from 'node:crypto';
import type { Server } from 'node:http';
import { SignJWT } from 'jose';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AUDIENCIA, EMISOR, crearVerificador } from '../src/jwtEntrante.js';
import { crearApp } from '../src/servidor.js';
import { config, log } from './apoyo.js';

const par = generateKeyPairSync('ed25519');
const ajeno = generateKeyPairSync('ed25519');

const firmar = (opts: { clave?: typeof par.privateKey; aud?: string; iss?: string; exp?: string; jti?: string | null } = {}) => {
  let t = new SignJWT({ scope: 'a2:middleware' }).setProtectedHeader({ alg: 'EdDSA' }).setIssuer(opts.iss ?? EMISOR).setAudience(opts.aud ?? AUDIENCIA).setIssuedAt().setExpirationTime(opts.exp ?? '1h');
  if (opts.jti !== null) t = t.setJti(opts.jti ?? 'jti-1');
  return t.sign(opts.clave ?? par.privateKey);
};

const ejecutar = vi.fn(async () => ({ id: 'c1' }) as never);
let servidor: Server;
let base: string;

beforeAll(async () => {
  const app = crearApp({
    config: config({ CORS_ORIGINS: 'https://apicobranza.ewinet.com', RATE_LIMIT_POR_MIN: '10000' }),
    log,
    sincronizador: { ejecutar, instantanea: async () => ({ enCurso: false }) as never },
    verificar: crearVerificador(par.publicKey),
  });
  await new Promise<void>((ok) => {
    servidor = app.listen(0, '127.0.0.1', 2048, () => ok());
  });
  base = `http://127.0.0.1:${(servidor.address() as { port: number }).port}`;
});
afterAll(() => new Promise<void>((ok) => servidor.close(() => ok())));

const pedir = (ruta: string, init: RequestInit & { token?: string } = {}) =>
  fetch(base + ruta, { ...init, headers: { ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}), ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers as Record<string, string>) } });

describe('el servicio sin JWT solo devuelve 401', () => {
  it.each(['/v1/estado', '/v1/salud', '/ruta/que/no/existe', '/'])('GET %s sin credencial → 401', async (ruta) => {
    const r = await pedir(ruta);
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ error: { codigo: 'NO_AUTORIZADO', mensaje: 'Credencial ausente o inválida' } });
  });

  it('POST /v1/sincronizar sin credencial → 401 y no pide ningún ciclo', async () => {
    ejecutar.mockClear();
    expect((await pedir('/v1/sincronizar', { method: 'POST', body: '{}' })).status).toBe(401);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('rechaza el JWT firmado con otra clave, vencido, con otra audiencia, con otro emisor, sin jti y el basura', async () => {
    const malos = [
      await firmar({ clave: ajeno.privateKey }),
      await firmar({ exp: '-1h' }),
      await firmar({ aud: 'ewinet-a2-ingesta' }), // el token de ingesta no sirve para entrar aquí
      await firmar({ iss: 'otro' }),
      await firmar({ jti: null }),
      'abc.def.ghi',
    ];
    for (const token of malos) expect((await pedir('/v1/estado', { token })).status).toBe(401);
  });

  it('rechaza un token "alg: none" y un esquema distinto de Bearer', async () => {
    const b = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const sinFirma = `${b({ alg: 'none' })}.${b({ iss: EMISOR, aud: AUDIENCIA, exp: 4102444800, jti: 'x' })}.`;
    expect((await pedir('/v1/estado', { token: sinFirma })).status).toBe(401);
    const r = await fetch(`${base}/v1/estado`, { headers: { Authorization: `Basic ${await firmar()}` } });
    expect(r.status).toBe(401);
  });
});

describe('con un JWT válido', () => {
  it('GET /v1/estado y /v1/salud responden 200', async () => {
    const token = await firmar();
    expect((await pedir('/v1/estado', { token })).status).toBe(200);
    expect((await pedir('/v1/salud', { token })).status).toBe(200);
  });

  it('una ruta inexistente da 404 (ya autenticado)', async () => {
    expect((await pedir('/nada', { token: await firmar() })).status).toBe(404);
  });

  it('POST /v1/sincronizar responde 202 de inmediato y pide el ciclo', async () => {
    ejecutar.mockClear();
    const r = await pedir('/v1/sincronizar', { method: 'POST', token: await firmar(), body: JSON.stringify({ entidades: ['facturas', 'cobros'], completo: false }) });
    expect(r.status).toBe(202);
    expect(ejecutar).toHaveBeenCalledWith(expect.objectContaining({ entidades: ['FACTURAS', 'COBROS'], completo: false }));
  });

  it('valida las entidades pedidas (422) y el JSON mal formado (400)', async () => {
    const token = await firmar();
    expect((await pedir('/v1/sincronizar', { method: 'POST', token, body: JSON.stringify({ entidades: ['nada'] }) })).status).toBe(422);
    expect((await pedir('/v1/sincronizar', { method: 'POST', token, body: '{mal' })).status).toBe(400);
  });

  it('600 peticiones (en oleadas de 100 simultáneas) se atienden sin tocar la base de datos', async () => {
    // Las oleadas evitan el límite de cola de conexiones nuevas de Windows de escritorio; en producción
    // nginx mantiene conexiones persistentes con el servicio, así que ese límite no se alcanza.
    const token = await firmar();
    const inicio = Date.now();
    for (let oleada = 0; oleada < 6; oleada++) {
      const rs = await Promise.all(Array.from({ length: 100 }, () => pedir('/v1/estado', { token })));
      expect(rs.every((r) => r.status === 200)).toBe(true);
    }
    expect(Date.now() - inicio).toBeLessThan(15_000);
  });
});

describe('CORS', () => {
  it('solo el origen de la API recibe Access-Control-Allow-Origin', async () => {
    const token = await firmar();
    const bueno = await pedir('/v1/salud', { token, headers: { Origin: 'https://apicobranza.ewinet.com' } });
    expect(bueno.headers.get('access-control-allow-origin')).toBe('https://apicobranza.ewinet.com');
    const malo = await pedir('/v1/salud', { token, headers: { Origin: 'https://sitio-ajeno.com' } });
    expect(malo.headers.get('access-control-allow-origin')).toBeNull();
  });
});

describe('cabeceras de seguridad', () => {
  it('no revela Express y trae las de helmet', async () => {
    const r = await pedir('/v1/estado');
    expect(r.headers.get('x-powered-by')).toBeNull();
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
  });
});
