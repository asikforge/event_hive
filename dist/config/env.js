import dotenv from "dotenv";
import path from "path";
//* dotenv config
dotenv.config({
    path: path.join(process.cwd(), ".env")
});
export const config = {
    database_url: process.env.DATABASE_URL,
    port: process.env.PORT,
    jwt_secret: process.env.JWT_SECRET,
    jwt_expire_in: process.env.JWT_EXPIRES_IN
};
//# sourceMappingURL=env.js.map