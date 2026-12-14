import { AppError } from "../utils/AppError";
const global_error_handler = (error, req, res, next) => {
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            ...(error.errors ? { errors: error.errors } : {}),
        });
        return;
    }
    console.error(error);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
export default global_error_handler;
//# sourceMappingURL=error.middleware.js.map