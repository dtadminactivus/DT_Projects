export enum UserRole {
    SUPER_ADMIN = "SUPER_ADMIN",
    APPROVER = "APPROVER",
    USER = "USER",
  }

  export enum PersonRole {
    CLIENT = "CLIENT",
    ARCHITECT = "ARCHITECT",
  }
  
  export type CurrentUserType = {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    profile_complete: boolean;
  };

  export interface Person {
    id: string;
    created_at: string;
    name: string;
    address: string;
    type: PersonRole;
  }

  export interface Vendor {
    id: string;
    name: string;
    gst_no: string;
    pan_no: string;
    created_at: string;
    primary_email: string;
    secondary_email: string;
    primary_contact: string;
    secondary_contact: string;
  }
  