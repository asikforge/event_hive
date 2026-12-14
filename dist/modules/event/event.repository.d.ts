declare const create_events: (data: any) => Promise<any>;
declare const get_all_events: (search?: string) => Promise<any[]>;
declare const get_single_event: (id: number) => Promise<any>;
declare const find_by_id: (id: number) => Promise<any>;
declare const get_sold_tickets: (event_id: number) => Promise<number>;
declare const update_event: (payload: any) => Promise<any>;
declare const find_event_exist: (id: number) => Promise<any>;
declare const has_confirme_bookings: (event_id: number) => Promise<boolean>;
declare const delete_event: (id: number) => Promise<void>;
export declare const event_repository: {
    create_events: typeof create_events;
    get_all_events: typeof get_all_events;
    get_single_event: typeof get_single_event;
    find_by_id: typeof find_by_id;
    get_sold_tickets: typeof get_sold_tickets;
    update_event: typeof update_event;
    delete_event: typeof delete_event;
    find_event_exist: typeof find_event_exist;
    has_confirme_bookings: typeof has_confirme_bookings;
};
export {};
//# sourceMappingURL=event.repository.d.ts.map