import { AppError } from "../../utils/AppError";
import { event_repository } from "./event.repository";
//* create_events
const create_events = async (payload, organizer_id) => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const errors = [];
    if (typeof title !== "string" || !title.trim())
        errors.push({ field: "title", message: "Title is required" });
    if (typeof description !== "string" || !description.trim())
        errors.push({ field: "description", message: "description is required" });
    if (typeof category !== "string" || !category.trim())
        errors.push({ field: "category", message: "category is required" });
    if (typeof date !== "string" ||
        !date.trim() ||
        !Number.isFinite(Date.parse(date)))
        errors.push({ field: "date", message: "Must be a valid date" });
    if (typeof location !== "string" || !location.trim())
        errors.push({ field: "location", message: "location is required" });
    if (typeof total_seats !== "number" ||
        !Number.isInteger(total_seats) ||
        total_seats <= 0)
        errors.push({
            field: "total_seats",
            message: "Must be a positive integer",
        });
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0)
        errors.push({ field: "price", message: "Must be 0 or more" });
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }
    const available_seats = total_seats;
    return await event_repository.create_events({
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
    });
};
//* get_all_events
const get_all_events = async (search) => {
    return await event_repository.get_all_events(search);
};
//* get_single_event
const get_single_event = async (id) => {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, "Invalid id");
    }
    const result = await event_repository.get_single_event(id);
    if (!result) {
        throw new AppError(404, "Event not found");
    }
    return result;
};
//* update_event
// const update_event = async (payload:any,id:number,user_id:number)=>{
//  const {title, description, category, date, location, total_seats, price} = payload;
//   if(!Number.isInteger(id) || id <= 0){
//   throw new AppError(400,"Invalid id")
// }
//   const hasField = [title, description, category, date, location, total_seats, price].some((v) => v != null)
//   if (!hasField) {
//     throw new AppError(400, "validation failure")
//   }
//  const event = await event_repository.update_event({
//   title, description, category, date, location, total_seats, price,id
//  })
// if(!event){
//   throw new AppError(404,"Event not found")
//  }
//   if (Number(event.organizer_id) !== Number(user_id)) {
//     throw new AppError(403, "You are not the owner of this event")
//   }
// if(event.total_seats !== undefined){
//   const tickit_sold = event.total_seats - event.available_seats;
//   if(event.total_seats < tickit_sold){
//     throw new AppError(401,"total_seats below tickets sold")
//   }
// }
// }
//* update_event
const update_event = async (payload, id, user_id) => {
    const { title, description, category, date, location, total_seats, price } = payload || {};
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, "Invalid id");
    }
    const hasField = [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
    ].some((v) => v != null);
    if (!hasField) {
        throw new AppError(400, "Validation Error", [
            { field: "body", message: "At least one field is required" },
        ]);
    }
    //?
    const updateErrors = [];
    if (title !== undefined && (typeof title !== "string" || !title.trim()))
        updateErrors.push({
            field: "title",
            message: "Must be a non-empty string",
        });
    if (description !== undefined &&
        (typeof description !== "string" || !description.trim()))
        updateErrors.push({
            field: "description",
            message: "Must be a non-empty string",
        });
    if (category !== undefined &&
        (typeof category !== "string" || !category.trim()))
        updateErrors.push({
            field: "category",
            message: "Must be a non-empty string",
        });
    if (location !== undefined &&
        (typeof location !== "string" || !location.trim()))
        updateErrors.push({
            field: "location",
            message: "Must be a non-empty string",
        });
    if (date !== undefined &&
        (typeof date !== "string" ||
            !date.trim() ||
            !Number.isFinite(Date.parse(date))))
        updateErrors.push({ field: "date", message: "Must be a valid date" });
    if (price !== undefined &&
        (typeof price !== "number" || !Number.isFinite(price) || price < 0))
        updateErrors.push({ field: "price", message: "Must be 0 or more" });
    if (updateErrors.length > 0) {
        throw new AppError(400, "Validation Error", updateErrors);
    }
    //?
    const event = await event_repository.find_by_id(id);
    if (!event) {
        throw new AppError(404, "Event not found");
    }
    if (Number(event.organizer_id) !== Number(user_id)) {
        throw new AppError(403, "You are not the owner of this event");
    }
    let available_seats = null;
    if (total_seats != null) {
        if (!Number.isInteger(total_seats) || total_seats <= 0) {
            throw new AppError(400, "Validation Error", [
                { field: "total_seats", message: "Must be a positive integer" },
            ]);
        }
        const sold = await event_repository.get_sold_tickets(id);
        available_seats = total_seats - sold;
        if (available_seats < 0) {
            throw new AppError(400, "total_seats below tickets sold");
        }
    }
    const result = await event_repository.update_event({
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        available_seats,
        id,
    });
    return result;
};
//* delete_event
const delete_event = async (id, user_id) => {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, "Invalid id");
    }
    const find_event = await event_repository.find_event_exist(id);
    if (!find_event) {
        throw new AppError(404, "Event not found");
    }
    if (Number(find_event.organizer_id) !== Number(user_id)) {
        throw new AppError(403, "You are not the owner of this event");
    }
    const has_confirmend = await event_repository.has_confirme_bookings(id);
    if (has_confirmend) {
        throw new AppError(400, "Event has confirmed booking");
    }
    await event_repository.delete_event(id);
    return null;
};
//! export
export const event_service = {
    create_events,
    get_all_events,
    get_single_event,
    update_event,
    delete_event,
};
//# sourceMappingURL=event.service.js.map