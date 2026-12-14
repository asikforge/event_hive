import type { Request, Response } from "express";
declare const create_events: (req: Request, res: Response) => Promise<void>;
declare const get_all_events: (req: Request, res: Response) => Promise<void>;
declare const get_single_event: (req: Request, res: Response) => Promise<void>;
declare const update_event: (req: Request, res: Response) => Promise<void>;
declare const delete_event: (req: Request, res: Response) => Promise<void>;
export declare const event_controllar: {
    create_events: typeof create_events;
    get_all_events: typeof get_all_events;
    get_single_event: typeof get_single_event;
    update_event: typeof update_event;
    delete_event: typeof delete_event;
};
export {};
//# sourceMappingURL=event.controllar.d.ts.map