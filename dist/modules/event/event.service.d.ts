import type { Ievents, IUpdateEvent } from "./event.interface";
declare const create_events: (payload: Ievents, organizer_id: number) => Promise<any>;
declare const get_all_events: (search?: string) => Promise<any[]>;
declare const get_single_event: (id: number) => Promise<any>;
declare const update_event: (payload: IUpdateEvent, id: number, user_id: number) => Promise<any>;
declare const delete_event: (id: number, user_id: number) => Promise<null>;
export declare const event_service: {
    create_events: typeof create_events;
    get_all_events: typeof get_all_events;
    get_single_event: typeof get_single_event;
    update_event: typeof update_event;
    delete_event: typeof delete_event;
};
export {};
//# sourceMappingURL=event.service.d.ts.map