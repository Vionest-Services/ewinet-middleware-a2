export type Fila = Record<string, unknown>;

export interface Consulta {
  /** Nombre de la consulta: "zonas", "facturas", "facturas_renglones"… */
  id: string;
  /** Facturas, renglones y cobros: solo desde esta fecha (AAAA-MM-DD). */
  desde: string;
}

export interface TablaRevisada {
  tabla: string;
  registros: number;
  megabytes: number;
}

/** Lectura de los datos de a2. Ninguna implementación escribe. */
export interface Fuente {
  readonly motor: string;
  leer(consulta: Consulta): Promise<Fila[]>;
  /** Comprueba que se pueden abrir las tablas que usan estas consultas. */
  probar(ids: readonly string[]): Promise<TablaRevisada[]>;
  cerrar(): Promise<void>;
}
