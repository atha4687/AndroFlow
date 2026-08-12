const fs = require("fs/promises");
const path = require("path");

const pool = require("./db");

const migrationsDirectory = path.join(__dirname, "migration");

const ensureMigrationsTable = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

const getMigrationFiles = async () => {
  const entries = await fs.readdir(migrationsDirectory, {
    withFileTypes: true,
  });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((firstFile, secondFile) =>
      firstFile.localeCompare(secondFile)
    );
};

const getAppliedMigrations = async (client) => {
  const result = await client.query(
    "SELECT name FROM schema_migrations"
  );

  return new Set(result.rows.map((row) => row.name));
};

const applyMigration = async (client, filename) => {
  const migrationPath = path.join(migrationsDirectory, filename);
  const migrationSql = await fs.readFile(migrationPath, "utf8");

  try {
    await client.query("BEGIN");
    await client.query(migrationSql);
    await client.query(
      "INSERT INTO schema_migrations (name) VALUES ($1)",
      [filename]
    );
    await client.query("COMMIT");
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // The connection may already be out of a transaction.
    }

    throw error;
  }
};

const runMigrations = async () => {
  const client = await pool.connect();

  try {
    await ensureMigrationsTable(client);

    const migrationFiles = await getMigrationFiles();
    const appliedMigrations = await getAppliedMigrations(client);

    if (migrationFiles.length === 0) {
      console.log("No migration files found.");
      return;
    }

    for (const filename of migrationFiles) {
      if (appliedMigrations.has(filename)) {
        console.log(`Skipping ${filename} (already applied)`);
        continue;
      }

      console.log(`Applying ${filename}...`);
      await applyMigration(client, filename);
      appliedMigrations.add(filename);
      console.log(`Applied ${filename}`);
    }

    console.log("Migrations complete.");
  } finally {
    client.release();
    await pool.end();
  }
};

runMigrations().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
});
