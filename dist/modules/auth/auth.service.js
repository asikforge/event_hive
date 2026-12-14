import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../utils/AppError";
import { config } from "../../config/env";
//* signup_user
const signup_user = async (payload) => {
    const { name, email, password, role } = payload;
    const errors = [];
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof name !== "string" || !name.trim()) {
        errors.push({ field: "name", message: "Name is required" });
    }
    if (typeof email !== "string" || !emailPattern.test(email.trim())) {
        errors.push({ field: "email", message: "Enter a valid email address" });
    }
    if (typeof password !== "string" || !password.trim()) {
        errors.push({ field: "password", message: "Password is required" });
    }
    if (role !== undefined && role !== "attendee" && role !== "organizer") {
        errors.push({
            field: "role",
            message: "Role must be attendee or organizer",
        });
    }
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }
    //* checked user already exist
    const normalizedEmail = email.trim().toLowerCase();
    const is_user_exist = await pool.query(`SELECT id FROM users WHERE LOWER(email) = $1`, [normalizedEmail]);
    if (is_user_exist.rows.length > 0) {
        throw new AppError(409, "Email already registered");
    }
    //* hash password
    const hash_password = await bcrypt.hash(password, 10);
    //* insert user in neon_db
    const users = await pool.query(`
        INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING id, name, email, role, created_at, updated_at
    `, [name.trim(), normalizedEmail, hash_password, role ?? null]);
    return users.rows[0];
};
//* login_user
const login_user = async (payload) => {
    const { email, password } = payload;
    const errors = [];
    if (typeof email !== "string" || !email.trim()) {
        errors.push({ field: "email", message: "Email is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
        errors.push({ field: "password", message: "Password is required" });
    }
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await pool.query(`SELECT * FROM users WHERE LOWER(email) = $1`, [
        normalizedEmail,
    ]);
    const result = user.rows[0];
    if (user.rowCount === 0) {
        throw new AppError(401, "invalid email or password");
    }
    const match_password = await bcrypt.compare(password, user.rows[0].password);
    if (!match_password) {
        throw new AppError(401, "invalid email or password");
    }
    //* jwt payload
    const jwt_payload = {
        id: user.rows[0].id,
        role: user.rows[0].role,
    };
    // console.log('jwt payload',jwt_payload);
    //* generate Accesstoken
    const access_token = jwt.sign(jwt_payload, config.jwt_secret, {
        expiresIn: (config.jwt_expire_in || "7d"),
    });
    // console.log("access_token",access_token);
    //* return user + Accesstoken
    return {
        token: access_token,
        user: {
            id: result.id,
            name: result.name,
            email: result.email,
            role: result.role,
        },
    };
};
//! export
export const auth_service = {
    signup_user,
    login_user,
};
//# sourceMappingURL=auth.service.js.map