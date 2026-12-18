export interface Db {
  query: <Row extends object>(sql: string, params?: readonly unknown[]) => Promise<Row[]>
}
