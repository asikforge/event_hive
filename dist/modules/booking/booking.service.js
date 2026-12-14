import { AppError } from "../../utils/AppError";
import { booking_repository } from "./booking.repository";
//* book_event_tickets
const book_event_tickets = async (payload, user_id) => {
    const { event_id, tickets_booked } = payload || {};
    if (!Number.isInteger(event_id) || event_id <= 0) {
        throw new AppError(400, "Validation Error", [
            { field: "event_id", message: "Must be a valid event id" },
        ]);
    }
    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
        throw new AppError(400, "Validation Error", [
            { field: "tickets_booked", message: "Must be at least 1" },
        ]);
    }
    const event = await booking_repository.find_by_id(event_id);
    if (!event) {
        throw new AppError(404, "Event not found");
    }
    if (Number(event.organizer_id) === Number(user_id)) {
        throw new AppError(403, "Organizers cannot book their own events");
    }
    if (new Date(event.date) < new Date()) {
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
        total_price,
    });
    if (!book_repository) {
        throw new AppError(400, "Insufficient seats");
    }
    return book_repository;
};
//* get_user_bookings
const get_user_bookings = async (user_id) => {
    const result = await booking_repository.get_user_bookings(user_id);
    return result;
};
//*cancel_bookings
const cancel_bookings = async (id, user_id) => {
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
    if (event && new Date(event.date) < new Date()) {
        throw new AppError(400, "Event has already passed");
    }
    const result = await booking_repository.cancel_bookings(find_booking);
    if (!result) {
        throw new AppError(409, "Booking already cancelled");
    }
    return result;
};
//! export
export const booking_service = {
    book_event_tickets,
    get_user_bookings,
    cancel_bookings,
};
//# sourceMappingURL=booking.service.js.map