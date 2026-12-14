export declare class AppError extends Error {
    statusCode: number;
    errors?: {
        field: string;
        message: string;
    }[] | undefined;
    constructor(statusCode: number, message: string, errors?: {
        field: string;
        message: string;
    }[]);
}
//# sourceMappingURL=AppError.d.ts.map