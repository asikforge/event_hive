import { pool } from "../../config/db";
//* create_events
const create_events = async (data) => {
    const result = await pool.query(`INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
      `, [
        data.title,
        data.description,
        data.category,
        data.date,
        data.location,
        data.total_seats,
        data.available_seats,
        data.price,
        data.organizer_id,
    ]);
    return result.rows[0];
};
//* get_all_events
const get_all_events = async (search) => {
    if (!search) {
        const result = await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
        return result.rows;
    }
    const result = await pool.query(`SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC`, [`%${search}%`]);
    return result.rows;
};
//* get_single_event
const get_single_event = async (id) => {
    const event = await pool.query(`
    SELECT * FROM events WHERE id = $1
  `, [id]);
    const eventResult = event.rows[0];
    if (!eventResult) {
        return null;
    }
    const organizer = await pool.query(`
    SELECT id,name,email FROM users WHERE id = $1
  `, [eventResult.organizer_id]);
    const { created_at, updated_at, ...rest } = eventResult;
    const result = {
        ...rest,
        organizer: organizer.rows[0],
        created_at,
        updated_at,
    };
    return result;
};
//* update_event
//? find_by_id
const find_by_id = async (id) => {
    const result = await pool.query(`
    SELECT * FROM events WHERE id = $1
  `, [id]);
    return result.rows[0] || null;
};
//? get_sold_tickets
const get_sold_tickets = async (event_id) => {
    const result = await pool.query(`
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    `, [event_id]);
    return Number(result.rows[0].sold);
};
//? update_event
const update_event = async (payload) => {
    const { title, description, category, date, location, total_seats, price, available_seats, id, } = payload;
    const update_result = await pool.query(`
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
  `, [
        title ?? null,
        description ?? null,
        category ?? null,
        date ?? null,
        location ?? null,
        total_seats ?? null,
        price ?? null,
        available_seats ?? null,
        id,
    ]);
    if (!update_result) {
        return null;
    }
    return update_result.rows[0];
};
//* delete_event
//? find_by_id
const find_event_exist = async (id) => {
    const is_exist_event = await pool.query(`
    SELECT * FROM events WHERE id = $1
  `, [id]);
    return is_exist_event.rows[0] || null;
};
//? confirmed booking
const has_confirme_bookings = async (event_id) => {
    const result = await pool.query(`
    SELECT 1 FROM bookings
    WHERE event_id = $1 AND status = 'confirmed'
    LIMIT 1
  `, [event_id]);
    return result.rows.length > 0;
};
//? delete_event
const delete_event = async (id) => {
    await pool.query(`
    DELETE FROM events WHERE id = $1
  `, [id]);
};
export const event_repository = {
    create_events,
    get_all_events,
    get_single_event,
    find_by_id,
    get_sold_tickets,
    update_event,
    delete_event,
    find_event_exist,
    has_confirme_bookings,
};
//# sourceMappingURL=event.repository.js.map