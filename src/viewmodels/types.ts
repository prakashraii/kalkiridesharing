export type EntityModal<T> =
  | { type: 'add' }
  | { type: 'edit'; row: T }
  | { type: 'view'; row: T }
  | { type: 'delete'; row: T }
  | { type: 'map'; row: T }
  | null
