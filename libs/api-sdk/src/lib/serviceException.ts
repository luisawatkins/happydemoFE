/**
 * @author <Omkar Gaikwad>
 * @description Service Exception
 * 
 */

import { ErrorDetails } from './types';

export class ServiceException extends Error {
    private errorDetails: ErrorDetails;
    private statusCode: number;

    constructor(errorDetails: any, statusCode: number) {
        super(errorDetails);
        this.errorDetails = errorDetails;
        this.statusCode = statusCode;
    }

    public getDetails() {
        return this.errorDetails;
    }

    public getMessage() {
        return this.errorDetails;
    }

    public getStatusCode() {
        return this.statusCode;
    }

    public getErrorCode() {
        return this.errorDetails.code;
    }
}
