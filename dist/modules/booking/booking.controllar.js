import { booking_service } from "./booking.service";
//* book_event_tickets
const book_event_tickets = async (req, res) => {
    try {
        const user = req.user;
        const result = await booking_service.book_event_tickets(req.body, user?.id);
        res.status(201).send({
            success: true,
            message: "Tickets booked successfully",
            data: result,
        });
    }
    catch (error) {
        const statusCode = error?.statusCode ?? 500;
        res.status(statusCode).send({
            success: false,
            message: statusCode === 500 ? "Internal server error" : error?.message,
            ...(error?.errors && { errors: error.errors }),
        });
    }
};
//* get_user_bookings
const get_user_booking = async (req, res) => {
    try {
        const user = req.user;
        const result = await booking_service.get_user_bookings(user?.id);
        res.status(200).send({
            success: true,
            message: "Bookings retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        const statusCode = error?.statusCode ?? 500;
        res.status(statusCode).send({
            success: false,
            message: statusCode === 500 ? "Internal server error" : error?.message,
            ...(error?.errors && { errors: error.errors }),
        });
    }
};
//* cancel_bookings
const cancel_bookings = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const user = req.user;
        const result = await booking_service.cancel_bookings(id, user?.id);
        res.status(200).send({
            success: true,
            message: "Booking cancelled successfully",
            data: result,
        });
    }
    catch (error) {
        const statusCode = error?.statusCode ?? 500;
        res.status(statusCode).send({
            success: false,
            message: statusCode === 500 ? "Internal server error" : error?.message,
            ...(error?.errors && { errors: error.errors }),
        });
    }
};
//! export
export const booking_controllar = {
    book_event_tickets,
    get_user_booking,
    cancel_bookings,
};
//# sourceMappingURL=booking.controllar.js.map