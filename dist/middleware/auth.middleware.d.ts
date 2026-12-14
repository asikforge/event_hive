import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types/type";
declare const auth: (...role: Role[]) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export default auth;
//# sourceMappingURL=auth.middleware.d.ts.map