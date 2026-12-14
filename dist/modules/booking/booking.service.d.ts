declare const book_event_tickets: (payload: any, user_id: number) => Promise<any>;
declare const get_user_bookings: (user_id: number) => Promise<{
    id: any;
    event: any;
    tickets_booked: any;
    total_price: any;
    status: any;
    created_at: any;
}[]>;
declare const cancel_bookings: (id: number, user_id: number) => Promise<any>;
export declare const booking_service: {
    book_event_tickets: typeof book_event_tickets;
    get_user_bookings: typeof get_user_bookings;
    cancel_bookings: typeof cancel_bookings;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map