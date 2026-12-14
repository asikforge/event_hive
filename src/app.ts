import express, { type Request, type Response } from "express";

import { auth_route } from "./modules/auth/auth.route";
import global_error_handler from "./middleware/error.middleware";
import { event_route } from "./modules/event/event.route";
import { booking_route } from "./modules/booking/booking.route";
import cors from 'cors';

const app = express();

//* middleware
app.use(cors());
app.use(express.json());

//Todo:- apis here
app.use("/api/v1/auth", auth_route);

app.use("/api/v1/events", event_route);

app.use("/api/v1/bookings", booking_route);

//* root route
app.get("/", (req: Request, res: Response) => {
  res.send({ Message: "This Is Event_Hive Root Route" });
});

//* global_error_handler
app.use(global_error_handler);

//! export
export default app;