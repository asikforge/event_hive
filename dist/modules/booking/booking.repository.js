import { pool } from "../../config/db";
//* find_by_id
const find_by_id = async (event_id) => {
    const event_exist = await pool.query(`
        SELECT * FROM events WHERE id = $1
    `, [event_id]);
    return event_exist.rows[0] || null;
};
//* book_event_tickets
const book_event_tickets = async (booking_data) => {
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
//* get_user_bookings
const get_user_bookings = async (user_id) => {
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
//* cancel_bookings
//? find_booking_by_id
const find_booking_by_id = async (id) => {
    const result = await pool.query(`
        SELECT * FROM bookings WHERE id = $1
    `, [id]);
    return result.rows[0] || null;
};
//? cancel_bookings
const cancel_bookings = async (booking) => {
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
        await client.query(`
        UPDATE events
        SET available_seats = available_seats + $1,
        updated_at = NOW()
        WHERE id = $2
    `, [cancelled.tickets_booked, cancelled.event_id]);
        await client.query("COMMIT");
        return cancelled;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
//! export
export const booking_repository = {
    book_event_tickets,
    find_by_id,
    get_user_bookings,
    cancel_bookings,
    find_booking_by_id
};
//# sourceMappingURL=booking.repository.js.map