import { Pool } from "pg";
import { config } from "./env";
//* pool--connect neon_db
export const pool = new Pool({
    connectionString: config.database_url,
});
//* database_table
const init_neon_db = async () => {
    try {
        await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
            id SERIAL UNIQUE PRIMARY KEY,
            name VARCHAR (100) NOT NULL,
            email VARCHAR (150) UNIQUE NOT NULL,
            password VARCHAR (255) NOT NULL,
            role VARCHAR (25) NOT NULL DEFAULT 'attendee'
            CHECK (role IN ('attendee','organizer')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `);
        //? events
        await pool.query(`
      CREATE TABLE IF NOT EXISTS events(
         id SERIAL UNIQUE PRIMARY KEY,
         title VARCHAR (255) NOT NULL,
         description TEXT NOT NULL,
         category VARCHAR (100) NOT NULL,
         date TIMESTAMPTZ  NOT NULL,
         location TEXT NOT NULL,
         total_seats INT NOT NULL CHECK (total_seats > 0),
         available_seats INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats ),
         price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
         organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
        //? bookings
        await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings(
      id SERIAL PRIMARY KEY,
      event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
     total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
      CHECK (status IN ('confirmed', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`);
        console.log("connect_neon_db & create_table");
    }
    catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};
//! export
export default init_neon_db;
//# sourceMappingURL=db.js.map