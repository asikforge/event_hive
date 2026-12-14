import { auth_service } from "./auth.service";
//* signup_user
const signup_user = async (req, res) => {
    try {
        const result = await auth_service.signup_user(req.body);
        res.status(201).send({
            success: true,
            message: "User registered successfully",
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
//* login user
const login_user = async (req, res) => {
    try {
        const result = await auth_service.login_user(req.body);
        res.status(200).send({
            success: true,
            message: "Login successful",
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
export const auth_controllar = {
    signup_user,
    login_user,
};
//# sourceMappingURL=auth.controllar.js.map