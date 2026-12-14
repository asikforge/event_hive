import { Router } from "express";
import { auth_controllar } from "./auth.controllar";
const router = Router();
//Todo:- signup users
router.post("/signup", auth_controllar.signup_user);
//Todo:- login user
router.post("/login", auth_controllar.login_user);
export const auth_route = router;
//# sourceMappingURL=auth.route.js.map