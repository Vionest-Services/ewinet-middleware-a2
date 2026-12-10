import * as http from 'http';
import * as https from 'https';

// Cliente HTTP mínimo sobre los módulos de Node (Node 12 no tiene fetch). HTTPS usa el OpenSSL y los
// certificados raíz que trae Node, no los de Windows: funciona igual en Windows Server 2008 R2.
// Si la API usara una autoridad que Node 12 no conoce, se agrega con la variable NODE_EXTRA_CA_CERTS.

export interface Respuesta {
  estado: number;
  cabeceras: http.IncomingHttpHeaders;
  texto: string;
}

export class ErrorTiempoAgotado extends Error {
  constructor() {
    super('tiempo de espera agotado');
    this.name = 'ErrorTiempoAgotado';
  }
}

export function solicitar(url: string, op: { metodo: 'GET' | 'POST'; cabeceras?: Record<string, string>; cuerpo?: string; timeoutMs: number }): Promise<Respuesta> {
  return new Promise<Respuesta>((ok, mal) => {
    const destino = new URL(url);
    const cuerpo = op.cuerpo === undefined ? undefined : Buffer.from(op.cuerpo, 'utf8');
    const cabeceras: Record<string, string | number> = { ...(op.cabeceras ?? {}) };
    if (cuerpo) cabeceras['Content-Length'] = cuerpo.length;
    const modulo = destino.protocol === 'https:' ? https : http;
    let terminado = false;
    let reloj: NodeJS.Timeout | undefined;
    const fin = (e: Error | null, r?: Respuesta) => {
      if (terminado) return;
      terminado = true;
      if (reloj) clearTimeout(reloj);
      if (e) mal(e);
      else ok(r as Respuesta);
    };
    const req = modulo.request(
      {
        protocol: destino.protocol,
        hostname: destino.hostname,
        port: destino.port || undefined,
        path: `${destino.pathname}${destino.search}`,
        method: op.metodo,
        headers: cabeceras,
      },
      (res) => {
        const trozos: Buffer[] = [];
        res.on('data', (t: Buffer) => trozos.push(t));
        res.on('end', () => fin(null, { estado: res.statusCode ?? 0, cabeceras: res.headers, texto: Buffer.concat(trozos).toString('utf8') }));
        res.on('error', (e) => fin(e));
      },
    );
    reloj = setTimeout(() => {
      fin(new ErrorTiempoAgotado());
      req.abort();
    }, op.timeoutMs);
    req.on('error', (e) => fin(e));
    if (cuerpo) req.write(cuerpo);
    req.end();
  });
}
