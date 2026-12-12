import { Request } from "express";
import { UserRole } from "../enums/user.enum.js";

export interface IPayload {
  id: number;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user: IPayload;
}
