import type { Request, Response } from "express";
declare const signup_user: (req: Request, res: Response) => Promise<void>;
declare const login_user: (req: Request, res: Response) => Promise<void>;
export declare const auth_controllar: {
    signup_user: typeof signup_user;
    login_user: typeof login_user;
};
export {};
//# sourceMappingURL=auth.controllar.d.ts.map