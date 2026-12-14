import type { Iusers } from "./auth.interface";
declare const signup_user: (payload: Iusers) => Promise<any>;
declare const login_user: (payload: {
    email: string;
    password: string;
}) => Promise<{
    token: string;
    user: {
        id: any;
        name: any;
        email: any;
        role: any;
    };
}>;
export declare const auth_service: {
    signup_user: typeof signup_user;
    login_user: typeof login_user;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map