import { Router } from "express";
import { booking_controllar } from "./booking.controllar";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types/type";
const router = Router();
//* booking_event_tickets
router.post("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.book_event_tickets);
//* get_user_bookings
router.get("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.get_user_booking);
//* cancel_bookings
router.patch("/:id/cancel", auth(USER_ROLE.attendee, USER_ROLE.organizer), booking_controllar.cancel_bookings);
export const booking_route = router;
//# sourceMappingURL=booking.route.js.map