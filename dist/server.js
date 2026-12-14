
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/config/db.ts
import { Pool } from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  database_url: process.env.DATABASE_URL,
  port: process.env.PORT,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expire_in: process.env.JWT_EXPIRES_IN
};

// src/config/db.ts
var pool = new Pool({
  connectionString: config.database_url
});
var init_neon_db = async () => {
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
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
};
var db_default = init_neon_db;

// src/modules/auth/auth.service.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  errors;
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
};

// src/modules/auth/auth.service.ts
var signup_user = async (payload) => {
  const { name, email, password, role } = payload;
  const errors = [];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof name !== "string" || !name.trim()) {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (typeof email !== "string" || !emailPattern.test(email.trim())) {
    errors.push({ field: "email", message: "Enter a valid email address" });
  }
  if (typeof password !== "string" || !password.trim()) {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (role !== void 0 && role !== "attendee" && role !== "organizer") {
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer"
    });
  }
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }
  const normalizedEmail = email.trim().toLowerCase();
  const is_user_exist = await pool.query(
    `SELECT id FROM users WHERE LOWER(email) = $1`,
    [normalizedEmail]
  );
  if (is_user_exist.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }
  const hash_password = await bcrypt.hash(password, 10);
  const users = await pool.query(
    `
        INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING id, name, email, role, created_at, updated_at
    `,
    [name.trim(), normalizedEmail, hash_password, role ?? null]
  );
  return users.rows[0];
};
var login_user = async (payload) => {
  const { email, password } = payload;
  const errors = [];
  if (typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required" });
  }
  if (typeof password !== "string" || !password.trim()) {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = await pool.query(`SELECT * FROM users WHERE LOWER(email) = $1`, [
    normalizedEmail
  ]);
  const result = user.rows[0];
  if (user.rowCount === 0) {
    throw new AppError(401, "invalid email or password");
  }
  const match_password = await bcrypt.compare(password, user.rows[0].password);
  if (!match_password) {
    throw new AppError(401, "invalid email or password");
  }
  const jwt_payload = {
    id: user.rows[0].id,
    role: user.rows[0].role
  };
  const access_token = jwt.sign(jwt_payload, config.jwt_secret, {
    expiresIn: config.jwt_expire_in || "7d"
  });
  return {
    token: access_token,
    user: {
      id: result.id,
      name: result.name,
      email: result.email,
      role: result.role
    }
  };
};
var auth_service = {
  signup_user,
  login_user
};

// src/modules/auth/auth.controllar.ts
var signup_user2 = async (req, res) => {
  try {
    const result = await auth_service.signup_user(req.body);
    res.status(201).send({
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var login_user2 = async (req, res) => {
  try {
    const result = await auth_service.login_user(req.body);
    res.status(200).send({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var auth_controllar = {
  signup_user: signup_user2,
  login_user: login_user2
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", auth_controllar.signup_user);
router.post("/login", auth_controllar.login_user);
var auth_route = router;

// src/middleware/error.middleware.ts
var global_error_handler = (error, req, res, next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...error.errors ? { errors: error.errors } : {}
    });
    return;
  }
  console.error(error);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};
var error_middleware_default = global_error_handler;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.repository.ts
var create_events = async (data) => {
  const result = await pool.query(
    `INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
      `,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.available_seats,
      data.price,
      data.organizer_id
    ]
  );
  return result.rows[0];
};
var get_all_events = async (search) => {
  if (!search) {
    const result2 = await pool.query(
      `SELECT * FROM events ORDER BY created_at DESC`
    );
    return result2.rows;
  }
  const result = await pool.query(
    `SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC`,
    [`%${search}%`]
  );
  return result.rows;
};
var get_single_event = async (id) => {
  const event = await pool.query(
    `
    SELECT * FROM events WHERE id = $1
  `,
    [id]
  );
  const eventResult = event.rows[0];
  if (!eventResult) {
    return null;
  }
  const organizer = await pool.query(
    `
    SELECT id,name,email FROM users WHERE id = $1
  `,
    [eventResult.organizer_id]
  );
  const { created_at, updated_at, ...rest } = eventResult;
  const result = {
    ...rest,
    organizer: organizer.rows[0],
    created_at,
    updated_at
  };
  return result;
};
var find_by_id = async (id) => {
  const result = await pool.query(
    `
    SELECT * FROM events WHERE id = $1
  `,
    [id]
  );
  return result.rows[0] || null;
};
var get_sold_tickets = async (event_id) => {
  const result = await pool.query(
    `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    `,
    [event_id]
  );
  return Number(result.rows[0].sold);
};
var update_event = async (payload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    available_seats,
    id
  } = payload;
  const update_result = await pool.query(
    `
    UPDATE events
    SET
    title = COALESCE ($1,title),
    description = COALESCE ($2,description),
    category = COALESCE ($3,category),
    date = COALESCE ($4,date),
    location = COALESCE ($5,location),
    total_seats = COALESCE ($6,total_seats),
    price = COALESCE ($7,price),
    available_seats = COALESCE ($8,available_seats),
    updated_at = NOW()
    WHERE id = $9
    RETURNING *
  `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      available_seats ?? null,
      id
    ]
  );
  if (!update_result) {
    return null;
  }
  return update_result.rows[0];
};
var find_event_exist = async (id) => {
  const is_exist_event = await pool.query(`
    SELECT * FROM events WHERE id = $1
  `, [id]);
  return is_exist_event.rows[0] || null;
};
var has_confirme_bookings = async (event_id) => {
  const result = await pool.query(`
    SELECT 1 FROM bookings
    WHERE event_id = $1 AND status = 'confirmed'
    LIMIT 1
  `, [event_id]);
  return result.rows.length > 0;
};
var delete_event = async (id) => {
  await pool.query(`
    DELETE FROM events WHERE id = $1
  `, [id]);
};
var event_repository = {
  create_events,
  get_all_events,
  get_single_event,
  find_by_id,
  get_sold_tickets,
  update_event,
  delete_event,
  find_event_exist,
  has_confirme_bookings
};

// src/modules/event/event.service.ts
var create_events2 = async (payload, organizer_id) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const errors = [];
  if (typeof title !== "string" || !title.trim())
    errors.push({ field: "title", message: "Title is required" });
  if (typeof description !== "string" || !description.trim())
    errors.push({ field: "description", message: "description is required" });
  if (typeof category !== "string" || !category.trim())
    errors.push({ field: "category", message: "category is required" });
  if (typeof date !== "string" || !date.trim() || !Number.isFinite(Date.parse(date)))
    errors.push({ field: "date", message: "Must be a valid date" });
  if (typeof location !== "string" || !location.trim())
    errors.push({ field: "location", message: "location is required" });
  if (typeof total_seats !== "number" || !Number.isInteger(total_seats) || total_seats <= 0)
    errors.push({
      field: "total_seats",
      message: "Must be a positive integer"
    });
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0)
    errors.push({ field: "price", message: "Must be 0 or more" });
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }
  const available_seats = total_seats;
  return await event_repository.create_events({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
  });
};
var get_all_events2 = async (search) => {
  return await event_repository.get_all_events(search);
};
var get_single_event2 = async (id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  const result = await event_repository.get_single_event(id);
  if (!result) {
    throw new AppError(404, "Event not found");
  }
  return result;
};
var update_event2 = async (payload, id, user_id) => {
  const { title, description, category, date, location, total_seats, price } = payload || {};
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  const hasField = [
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price
  ].some((v) => v != null);
  if (!hasField) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "At least one field is required" }
    ]);
  }
  const updateErrors = [];
  if (title !== void 0 && (typeof title !== "string" || !title.trim()))
    updateErrors.push({
      field: "title",
      message: "Must be a non-empty string"
    });
  if (description !== void 0 && (typeof description !== "string" || !description.trim()))
    updateErrors.push({
      field: "description",
      message: "Must be a non-empty string"
    });
  if (category !== void 0 && (typeof category !== "string" || !category.trim()))
    updateErrors.push({
      field: "category",
      message: "Must be a non-empty string"
    });
  if (location !== void 0 && (typeof location !== "string" || !location.trim()))
    updateErrors.push({
      field: "location",
      message: "Must be a non-empty string"
    });
  if (date !== void 0 && (typeof date !== "string" || !date.trim() || !Number.isFinite(Date.parse(date))))
    updateErrors.push({ field: "date", message: "Must be a valid date" });
  if (price !== void 0 && (typeof price !== "number" || !Number.isFinite(price) || price < 0))
    updateErrors.push({ field: "price", message: "Must be 0 or more" });
  if (updateErrors.length > 0) {
    throw new AppError(400, "Validation Error", updateErrors);
  }
  const event = await event_repository.find_by_id(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (Number(event.organizer_id) !== Number(user_id)) {
    throw new AppError(403, "You are not the owner of this event");
  }
  let available_seats = null;
  if (total_seats != null) {
    if (!Number.isInteger(total_seats) || total_seats <= 0) {
      throw new AppError(400, "Validation Error", [
        { field: "total_seats", message: "Must be a positive integer" }
      ]);
    }
    const sold = await event_repository.get_sold_tickets(id);
    available_seats = total_seats - sold;
    if (available_seats < 0) {
      throw new AppError(400, "total_seats below tickets sold");
    }
  }
  const result = await event_repository.update_event({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    available_seats,
    id
  });
  return result;
};
var delete_event2 = async (id, user_id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  const find_event = await event_repository.find_event_exist(id);
  if (!find_event) {
    throw new AppError(404, "Event not found");
  }
  if (Number(find_event.organizer_id) !== Number(user_id)) {
    throw new AppError(403, "You are not the owner of this event");
  }
  const has_confirmend = await event_repository.has_confirme_bookings(id);
  if (has_confirmend) {
    throw new AppError(400, "Event has confirmed booking");
  }
  await event_repository.delete_event(id);
  return null;
};
var event_service = {
  create_events: create_events2,
  get_all_events: get_all_events2,
  get_single_event: get_single_event2,
  update_event: update_event2,
  delete_event: delete_event2
};

// src/modules/event/event.controllar.ts
var create_events3 = async (req, res) => {
  try {
    const organizer_id = req.user.id;
    const result = await event_service.create_events(req.body, organizer_id);
    res.status(201).send({
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var get_all_events3 = async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : void 0;
    const result = await event_service.get_all_events(search);
    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var get_single_event3 = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await event_service.get_single_event(Number(id));
    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var update_event3 = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const user = req.user;
    const result = await event_service.update_event(req.body, id, user.id);
    res.status(200).send({
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var delete_event3 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const result = await event_service.delete_event(Number(id), user.id);
    res.status(200).send({
      success: true,
      message: "Event deleted successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var event_controllar = {
  create_events: create_events3,
  get_all_events: get_all_events3,
  get_single_event: get_single_event3,
  update_event: update_event3,
  delete_event: delete_event3
};

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var auth = (...role) => {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization;
      if (!header) {
        throw new AppError(401, "token is missing");
      }
      const token = header.startsWith("Bearer ") ? header.split(" ")[1] : header;
      if (!token) {
        throw new AppError(401, "token is missing");
      }
      let decoded;
      try {
        decoded = jwt2.verify(token, config.jwt_secret);
      } catch {
        throw new AppError(401, "Invalid or expired token");
      }
      const result = await pool.query(
        `SELECT id, role FROM users WHERE id = $1`,
        [decoded.id]
      );
      if (result.rowCount === 0) {
        throw new AppError(401, "Invalid Token");
      }
      const user = result.rows[0];
      if (role.length && !role.includes(user.role)) {
        throw new AppError(403, "caller is not an organizer");
      }
      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_middleware_default = auth;

// src/types/type.ts
var USER_ROLE = {
  organizer: "organizer",
  attendee: "attendee"
};

// src/modules/event/event.route.ts
var router2 = Router2();
router2.post("/", auth_middleware_default(USER_ROLE.organizer), event_controllar.create_events);
router2.get("/", event_controllar.get_all_events);
router2.get("/:id", event_controllar.get_single_event);
router2.patch("/:id", auth_middleware_default(USER_ROLE.organizer), event_controllar.update_event);
router2.delete("/:id", auth_middleware_default(USER_ROLE.organizer), event_controllar.delete_event);
var event_route = router2;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.repository.ts
var find_by_id2 = async (event_id) => {
  const event_exist = await pool.query(`
        SELECT * FROM events WHERE id = $1
    `, [event_id]);
  return event_exist.rows[0] || null;
};
var book_event_tickets = async (booking_data) => {
  const { event_id, attendee_id, tickets_booked, total_price } = booking_data;
  const result = await pool.query(`
        WITH seat_update AS (
            UPDATE events
            SET available_seats = available_seats - $1,
            updated_at = NOW()
            WHERE id = $2 AND available_seats >= $1
            RETURNING id
        
        )
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        SELECT $2,$3,$1,$4 ,'confirmed'
        FROM seat_update
        RETURNING *
    `, [tickets_booked, event_id, attendee_id, total_price]);
  return result.rows[0] || null;
};
var get_user_bookings = async (user_id) => {
  const bookings = await pool.query(`
    SELECT * FROM bookings WHERE attendee_id = $1
    ORDER BY created_at DESC, id DESC
`, [user_id]);
  const result = [];
  for (const booking of bookings.rows) {
    const event = await pool.query(`
        SELECT id,title,date,location FROM events WHERE id = $1
    `, [booking.event_id]);
    result.push({
      id: booking.id,
      event: event.rows[0],
      tickets_booked: booking.tickets_booked,
      total_price: booking.total_price,
      status: booking.status,
      created_at: booking.created_at
    });
  }
  return result;
};
var find_booking_by_id = async (id) => {
  const result = await pool.query(`
        SELECT * FROM bookings WHERE id = $1
    `, [id]);
  return result.rows[0] || null;
};
var cancel_bookings = async (booking) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(`
        UPDATE bookings
        SET status = 'cancelled', updated_at = NOW()
        WHERE id = $1 AND status = 'confirmed'
        RETURNING *
    `, [booking.id]);
    if (updated.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const cancelled = updated.rows[0];
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1,
        updated_at = NOW()
        WHERE id = $2
    `,
      [cancelled.tickets_booked, cancelled.event_id]
    );
    await client.query("COMMIT");
    return cancelled;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var booking_repository = {
  book_event_tickets,
  find_by_id: find_by_id2,
  get_user_bookings,
  cancel_bookings,
  find_booking_by_id
};

// src/modules/booking/booking.service.ts
var book_event_tickets2 = async (payload, user_id) => {
  const { event_id, tickets_booked } = payload || {};
  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw new AppError(400, "Validation Error", [
      { field: "event_id", message: "Must be a valid event id" }
    ]);
  }
  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError(400, "Validation Error", [
      { field: "tickets_booked", message: "Must be at least 1" }
    ]);
  }
  const event = await booking_repository.find_by_id(event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (Number(event.organizer_id) === Number(user_id)) {
    throw new AppError(403, "Organizers cannot book their own events");
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Event has already passed");
  }
  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient seats");
  }
  const total_price = (Number(event.price) * tickets_booked).toFixed(2);
  const book_repository = await booking_repository.book_event_tickets({
    event_id,
    attendee_id: user_id,
    tickets_booked,
    total_price
  });
  if (!book_repository) {
    throw new AppError(400, "Insufficient seats");
  }
  return book_repository;
};
var get_user_bookings2 = async (user_id) => {
  const result = await booking_repository.get_user_bookings(user_id);
  return result;
};
var cancel_bookings2 = async (id, user_id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  const find_booking = await booking_repository.find_booking_by_id(id);
  if (!find_booking) {
    throw new AppError(404, "Booking not found");
  }
  if (Number(find_booking.attendee_id) !== Number(user_id)) {
    throw new AppError(403, "You are not the owner of this booking");
  }
  if (find_booking.status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }
  const event = await booking_repository.find_by_id(find_booking.event_id);
  if (event && new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Event has already passed");
  }
  const result = await booking_repository.cancel_bookings(find_booking);
  if (!result) {
    throw new AppError(409, "Booking already cancelled");
  }
  return result;
};
var booking_service = {
  book_event_tickets: book_event_tickets2,
  get_user_bookings: get_user_bookings2,
  cancel_bookings: cancel_bookings2
};

// src/modules/booking/booking.controllar.ts
var book_event_tickets3 = async (req, res) => {
  try {
    const user = req.user;
    const result = await booking_service.book_event_tickets(
      req.body,
      user?.id
    );
    res.status(201).send({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var get_user_booking = async (req, res) => {
  try {
    const user = req.user;
    const result = await booking_service.get_user_bookings(user?.id);
    res.status(200).send({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var cancel_bookings3 = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const user = req.user;
    const result = await booking_service.cancel_bookings(
      id,
      user?.id
    );
    res.status(200).send({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    const statusCode = error?.statusCode ?? 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error?.message,
      ...error?.errors && { errors: error.errors }
    });
  }
};
var booking_controllar = {
  book_event_tickets: book_event_tickets3,
  get_user_booking,
  cancel_bookings: cancel_bookings3
};

// src/modules/booking/booking.route.ts
var router3 = Router3();
router3.post("/", auth_middleware_default(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.book_event_tickets);
router3.get("/", auth_middleware_default(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.get_user_booking);
router3.patch("/:id/cancel", auth_middleware_default(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.cancel_bookings);
var booking_route = router3;

// src/app.ts
import cors from "cors";
var app = express();
app.use(cors());
app.use(express.json());
app.use("/api/v1/auth", auth_route);
app.use("/api/v1/events", event_route);
app.use("/api/v1/bookings", booking_route);
app.get("/", (req, res) => {
  res.send({ Message: "This Is Event_Hive Root Route" });
});
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var main = async () => {
  await db_default();
  app_default.listen(config.port, () => {
    console.log(`The Event_Hive Server is runing on port ${config.port}`);
  });
};
main().catch((error) => {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
});
//! export
//# sourceMappingURL=server.js.map