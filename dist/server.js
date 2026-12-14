import app from "./app";
import init_neon_db from "./config/db";
import { config } from "./config/env";
const main = async () => {
    //* init neon_db
    await init_neon_db();
    //*listinner
    app.listen(config.port, () => {
        console.log(`The Event_Hive Server is runing on port ${config.port}`);
    });
};
main().catch((error) => {
    console.error("Server startup failed:", error);
    process.exitCode = 1;
});
//# sourceMappingURL=server.js.map