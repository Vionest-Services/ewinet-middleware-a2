import * as assert from 'assert';
import { idLote, vencimientoDeJwt } from '../src/clienteApi';
import { leerConfig } from '../src/config';
import { interpretarEnv } from '../src/entorno';
import { crearLogger } from '../src/logger';
import { ahoraCaracas, base64Url, desdeBase64Url, diaCaracas, restarDias } from '../src/util';

describe('archivo .env', () => {
  it('lee claves, ignora comentarios y respeta las comillas', () => {
    const env = interpretarEnv('\uFEFF# comentario\r\nA=1\r\nB = dos  # nota\nC="con # dentro"\nD=\'simple\'\nexport E=5\nF=\n  G=\\\\servidor\\A2\\EMPRE001\\DATA\nmala linea\n');
    assert.deepStrictEqual(env, { A: '1', B: 'dos', C: 'con # dentro', D: 'simple', E: '5', F: '', G: '\\\\servidor\\A2\\EMPRE001\\DATA' });
  });
});

describe('configuración', () => {
  const minimo = { NODE_ENV: 'production', A2_DB_MOTOR: 'dbisam', A2_DATOS_DIR: 'D:\\A2\\EMPRE001\\DATA', EWINET_JWT: 'x'.repeat(60) };

  it('con lo mínimo arranca con los valores por defecto', () => {
    const c = leerConfig(minimo as NodeJS.ProcessEnv);
    assert.strictEqual(c.EWINET_API_URL, 'https://apicobranza.ewinet.com');
    assert.strictEqual(c.INTERVALO_MIN, 10);
    assert.strictEqual(c.LOTE_REGISTROS, 1000);
    assert.strictEqual(c.SINCRONIZAR_AL_INICIAR, true);
    assert.strictEqual(c.REENVIO_COMPLETO_HORA, 3);
    assert.deepStrictEqual(c.ENTIDADES, ['zonas', 'clientes', 'facturas', 'cobros']);
  });

  it('ENTIDADES: en el orden del contrato y sin nombres desconocidos', () => {
    assert.deepStrictEqual(leerConfig({ ...minimo, ENTIDADES: 'Cobros, zonas,tasas' } as NodeJS.ProcessEnv).ENTIDADES, ['zonas', 'cobros', 'tasas']);
    assert.throws(() => leerConfig({ ...minimo, ENTIDADES: 'zonas,pagos' } as NodeJS.ProcessEnv), /ENTIDADES: pagos no es una de/);
  });

  it('junta todos los errores en un solo mensaje', () => {
    assert.throws(
      () => leerConfig({ NODE_ENV: 'production', A2_DB_MOTOR: 'dbisam', EWINET_API_URL: 'http://api', INTERVALO_MIN: '0', SINCRONIZAR_AL_INICIAR: 'quizas' } as NodeJS.ProcessEnv),
      (e: Error) =>
        ['EWINET_API_URL: en producción', 'EWINET_JWT: falta', 'A2_DATOS_DIR: A2_DB_MOTOR=dbisam', 'INTERVALO_MIN: debe ser un entero', 'SINCRONIZAR_AL_INICIAR: debe ser'].every((t) => e.message.includes(t)),
    );
  });

  it('rechaza un motor que no existe', () => {
    assert.throws(() => leerConfig({ ...minimo, A2_DB_MOTOR: 'odbc' } as NodeJS.ProcessEnv), /A2_DB_MOTOR: "odbc" no es uno de dbisam \| json/);
  });
});

describe('utilidades', () => {
  it('día y hora de Caracas (UTC−4 fijo)', () => {
    assert.strictEqual(diaCaracas(new Date('2026-09-13T03:59:00Z')), '2026-09-12');
    assert.strictEqual(diaCaracas(new Date('2026-09-13T04:00:00Z')), '2026-09-13');
    assert.deepStrictEqual(ahoraCaracas(new Date('2026-12-31T23:30:00Z')), { fecha: '2026-12-31', hora: 19 });
    assert.deepStrictEqual(ahoraCaracas(new Date('2027-01-01T02:00:00Z')), { fecha: '2026-12-31', hora: 22 });
    assert.strictEqual(restarDias('2026-03-01', 1), '2026-02-28');
  });

  it('base64url sin relleno, ida y vuelta', () => {
    const b = Buffer.from([0xfb, 0xff, 0xfe, 0x3e, 0x3f]);
    assert.strictEqual(base64Url(b), '-__-Pj8');
    assert.strictEqual(desdeBase64Url(base64Url(Buffer.from('{"exp":1}'))), '{"exp":1}');
  });

  it('lee el vencimiento del JWT sin verificarlo', () => {
    const jwt = `${base64Url(Buffer.from('{"alg":"EdDSA"}'))}.${base64Url(Buffer.from('{"exp":1800000000}'))}.firma`;
    assert.strictEqual(vencimientoDeJwt(jwt)?.toISOString(), '2027-01-15T08:00:00.000Z');
    assert.strictEqual(vencimientoDeJwt('basura'), null);
    assert.strictEqual(vencimientoDeJwt(undefined), null);
  });

  it('el id del lote es estable para el mismo contenido', () => {
    const a = idLote('c1', 'ZONAS', 1, [{ codigo: 'A' }]);
    assert.strictEqual(a, idLote('c1', 'ZONAS', 1, [{ codigo: 'A' }]));
    assert.notStrictEqual(a, idLote('c1', 'ZONAS', 1, [{ codigo: 'B' }]));
    assert.ok(/^zonas-c1-1-[A-Za-z0-9_-]{8}$/.test(a), a);
  });
});

describe('registro de eventos', () => {
  it('escribe JSON por línea, respeta el nivel y oculta credenciales', () => {
    const lineas: string[] = [];
    const log = crearLogger('info', { servicio: 'prueba' }, (l) => lineas.push(l)).child({ ciclo: 'c1' });
    log.debug('no se ve');
    log.info({ EWINET_JWT: 'secreto', cadenaConexion: 'DSN=x;PWD=y', entidad: 'ZONAS' }, 'hola');
    log.error({ err: new Error('fallo') }, 'mal');
    assert.strictEqual(lineas.length, 2);
    const uno = JSON.parse(lineas[0] ?? '') as Record<string, unknown>;
    assert.strictEqual(uno.nivel, 'info');
    assert.strictEqual(uno.servicio, 'prueba');
    assert.strictEqual(uno.ciclo, 'c1');
    assert.strictEqual(uno.msg, 'hola');
    assert.strictEqual(uno.EWINET_JWT, '[oculto]');
    assert.strictEqual(uno.cadenaConexion, '[oculto]');
    assert.strictEqual(uno.entidad, 'ZONAS');
    assert.strictEqual((JSON.parse(lineas[1] ?? '') as { err: { mensaje: string } }).err.mensaje, 'fallo');
    assert.ok(!lineas.join('').includes('secreto'));
  });
});
