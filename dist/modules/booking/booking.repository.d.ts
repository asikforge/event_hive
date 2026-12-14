import type { Ibooking_data } from "./booking.interface";
declare const find_by_id: (event_id: number) => Promise<any>;
declare const book_event_tickets: (booking_data: Ibooking_data) => Promise<any>;
declare const get_user_bookings: (user_id: number) => Promise<{
    id: any;
    event: any;
    tickets_booked: any;
    total_price: any;
    status: any;
    created_at: any;
}[]>;
declare const find_booking_by_id: (id: number) => Promise<any>;
declare const cancel_bookings: (booking: any) => Promise<any>;
export declare const booking_repository: {
    book_event_tickets: typeof book_event_tickets;
    find_by_id: typeof find_by_id;
    get_user_bookings: typeof get_user_bookings;
    cancel_bookings: typeof cancel_bookings;
    find_booking_by_id: typeof find_booking_by_id;
};
export {};
//# sourceMappingURL=booking.repository.d.ts.map