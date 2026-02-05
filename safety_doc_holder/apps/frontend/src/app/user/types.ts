export type CurrentUserType = {
  _id: string;
  first_name?: string;
  last_name?: string;
  email: string;
  role: "ADMIN" | "USER";
  is_active: boolean;
  isVerified: boolean;
  created_at: Date;
  last_login?: Date;
};
