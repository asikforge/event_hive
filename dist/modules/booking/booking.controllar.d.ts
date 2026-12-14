import type { Request, Response } from "express";
declare const book_event_tickets: (req: Request, res: Response) => Promise<void>;
declare const get_user_booking: (req: Request, res: Response) => Promise<void>;
declare const cancel_bookings: (req: Request, res: Response) => Promise<void>;
export declare const booking_controllar: {
    book_event_tickets: typeof book_event_tickets;
    get_user_booking: typeof get_user_booking;
    cancel_bookings: typeof cancel_bookings;
};
export {};
//# sourceMappingURL=booking.controllar.d.ts.map