import { GroupBase } from "react-select"
import { Client } from "./client"

export interface ResponseData {
    count: number
    urls: string[]
    roles: readonly (string | GroupBase<string>)[]
    token: string
    message: string
    countryCodes: readonly (string | GroupBase<string>)[]
    employeeDesignations:readonly (string | GroupBase<string>)[]
    clientEmployeeDesignations:readonly (string | GroupBase<string>)[]
    clients:Client[]
}

export interface ApiResponse {
    status: 0 | 1;
    data?: ResponseData;
    message?: string;
}