export class ParamManager<T extends Record<string, number>> {
  private values: T;
  private mappings: Partial<Record<keyof T, (val: number) => void>>;

  constructor(
    defaults: T,
    mappings?: Partial<Record<keyof T, (val: number) => void>>
  ) {
    this.values = { ...defaults };
    this.mappings = mappings ?? {};
  }

  get<K extends keyof T>(key: K): T[K] {
    return this.values[key];
  }

  set(params: Partial<Record<keyof T, number>>) {
    for (const key in params) {
      if (key in this.values) {
        const val = params[key]!;
        this.values[key as keyof T] = val as T[keyof T];
        if (this.mappings[key]) {
          this.mappings[key]!(val);
        }
      }
    }
  }

  getAll(): T {
    return { ...this.values };
  }

  setAll(params: T) {
    for (const key in params) {
      this.values[key] = params[key];
      if (this.mappings[key]) {
        this.mappings[key]!(params[key]);
      }
    }
  }
}
