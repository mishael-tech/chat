import {migrate} from "drizzle-orm/node-postgres/migrator";
import {db, pool} from "./index.js";

async function main() {
    console.log("Starting database migration...");
    await migrate(db, {migrationsFolder: "./migrations"});

    console.log("Database migration completed successfully.");
    await pool.end();
}

main().catch((error) => {
    console.error("Database migration failed:", error);
    process.exit(1);
});