import jwt, {} from "jsonwebtoken";
import { config } from "../config/env";
import { pool } from "../config/db";
import { AppError } from "../utils/AppError";
const auth = (...role) => {
    return async (req, res, next) => {
        try {
            const header = req.headers.authorization;
            if (!header) {
                throw new AppError(401, "token is missing");
            }
            const token = header.startsWith("Bearer ")
                ? header.split(" ")[1]
                : header;
            if (!token) {
                throw new AppError(401, "token is missing");
            }
            let decoded;
            try {
                decoded = jwt.verify(token, config.jwt_secret);
            }
            catch {
                throw new AppError(401, "Invalid or expired token");
            }
            const result = await pool.query(`SELECT id, role FROM users WHERE id = $1`, [decoded.id]);
            if (result.rowCount === 0) {
                throw new AppError(401, "Invalid Token");
            }
            const user = result.rows[0];
            if (role.length && !role.includes(user.role)) {
                throw new AppError(403, "caller is not an organizer");
            }
            req.user = user;
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
export default auth;
//# sourceMappingURL=auth.middleware.js.map