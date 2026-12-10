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
  /** Prueba de conexión (una consulta trivial). */
  probar(): Promise<void>;
  cerrar(): Promise<void>;
}
