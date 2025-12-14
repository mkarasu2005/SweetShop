import sql from "mssql";

const config: sql.config = {
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  server: process.env.DB_SERVER!,
  database: process.env.DB_DATABASE!,
  options: {
    encrypt: true,
    trustServerCertificate: false
  }
};

export const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => pool);

export { sql };
