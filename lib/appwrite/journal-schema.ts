// Fail closed on unexpected metadata before attempting the separate live acceptance tests.
type Column = { key: string; type: string; status: string; required: boolean;
  array?: boolean | null; size?: number; min?: number | bigint | null; max?: number | bigint | null };
type Index = { key: string; type: string; status: string; columns: string[]; orders?: string[] | null };
type Table = { $id: string; databaseId: string; enabled: boolean; rowSecurity: boolean;
  $permissions: string[]; columns: Column[]; indexes: Index[] };

export function journalSchemaReady(table: Table) {
  if (table.$id !== "commercial_journal_v1" || table.databaseId !== "evans_jep_core" ||
      table.enabled !== true || table.rowSecurity !== true ||
      !Array.isArray(table.$permissions) || table.$permissions.length !== 0 ||
      !Array.isArray(table.columns) || table.columns.length !== 3 || !Array.isArray(table.indexes)) return false;
  if (table.columns.some(column => column.status !== "available" || column.required !== true || column.array)) return false;
  const field = (key: string) => table.columns.find(column => column.key === key);
  const stream = field("stream");
  const sequence = field("sequence");
  return stream?.type === "varchar" && stream.size === 64 && field("payload")?.type === "mediumtext" &&
    sequence?.type === "integer" && sequence.min === 1 && sequence.max === 64 &&
    table.indexes.some(index => index.key === "stream_sequence" && index.type === "unique" &&
      index.status === "available" && JSON.stringify(index.columns) === '["stream","sequence"]' &&
      JSON.stringify(index.orders) === '["ASC","ASC"]');
}
