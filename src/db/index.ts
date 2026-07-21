import {drizzle} from "drizzle-orm/node-postgres";
import pg from "pg";
import {env} from "../config/env.js";
import * as schema from "../models/index.js";

const {Pool} = pg;

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeOutMillis: 30_000,
});

export const db = drizzle(pool, {schema});

export type Database = typeof db;