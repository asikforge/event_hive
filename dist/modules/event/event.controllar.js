import { event_service } from "./event.service";
//* create_events
const create_events = async (req, res) => {
    try {
        const organizer_id = req.user.id;
        const result = await event_service.create_events(req.body, organizer_id);
        res.status(201).send({
            success: true,
            message: "Event created successfully",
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
//* get_all_events
const get_all_events = async (req, res) => {
    try {
        const search = typeof req.query.search === "string"
            ? req.query.search.trim()
            : undefined;
        const result = await event_service.get_all_events(search);
        res.status(200).send({
            success: true,
            message: "Events retrieved successfully",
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
//* get_single_event
const get_single_event = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await event_service.get_single_event(Number(id));
        res.status(200).send({
            success: true,
            message: "Event retrieved successfully",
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
//* updated_event
const update_event = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const user = req.user;
        const result = await event_service.update_event(req.body, id, user.id);
        res.status(200).send({
            success: true,
            message: "Event updated successfully",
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
//* delete_event
const delete_event = async (req, res) => {
    try {
        const { id } = req.params;
        const user = req.user;
        const result = await event_service.delete_event(Number(id), user.id);
        res.status(200).send({
            success: true,
            message: "Event deleted successfully",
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
export const event_controllar = {
    create_events,
    get_all_events,
    get_single_event,
    update_event,
    delete_event,
};
//# sourceMappingURL=event.controllar.js.map