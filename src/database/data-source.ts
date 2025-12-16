// src/database/index.ts
import "reflect-metadata";
import { DataSource } from "typeorm";
import path from "path";
// Certifique-se de ter o dotenv instalado: npm install dotenv
import * as dotenv from "dotenv";

// Carrega as variáveis do arquivo .env
dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "docker",
    database: process.env.DB_NAME || "caminhodosol_db",
    synchronize: true,
    logging: false,
    entities: [
        path.join(__dirname, "..", "modules", "**", "*.entity.{ts,js}")
    ],
    migrations: [
        path.join(__dirname, "./migrations", "*.{ts,js}")
    ],
    subscribers: [],
});

export const initializeDatabase = async () => {
    try {
        await AppDataSource.initialize();
        console.log("> Database connected successfully via TypeORM!");
    } catch (error) {
        console.error("> Error during Data Source initialization:", error);
        process.exit(1); // Encerra o processo se o banco não conectar
    }
};