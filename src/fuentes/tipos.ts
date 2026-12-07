export type Fila = Record<string, unknown>;

export interface Consulta {
  /** Nombre de la consulta: "zonas", "facturas", "facturas_renglones"… */
  id: string;
  /** SQL ya validado como solo lectura y con :desde sustituido. */
  sql: string;
}

/** Lectura de la base de datos de a2. Ninguna implementación escribe: solo ejecuta SELECT. */
export interface Fuente {
  readonly motor: string;
  leer(consulta: Consulta): Promise<Fila[]>;
  /** Prueba de conexión (SELECT trivial). */
  probar(): Promise<void>;
  cerrar(): Promise<void>;
}

/** Carga un controlador opcional con un mensaje útil si no está instalado. */
export async function cargarControlador<T = any>(paquete: string): Promise<T> { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    const m = (await import(paquete)) as { default?: T } & T;
    return (m.default ?? m) as T;
  } catch (e) {
    throw new Error(`Falta el controlador "${paquete}". Instálelo con: npm install ${paquete}  (${e instanceof Error ? e.message : String(e)})`);
  }
}
