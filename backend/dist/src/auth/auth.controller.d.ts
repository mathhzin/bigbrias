import { Request } from 'express';
import { AuthUser } from './auth.types';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(dto: RegisterDto): Promise<{
        token: string;
        user: {
            id: number;
            email: string;
            name: string;
            isAdmin: boolean;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        user: {
            id: number;
            name: string;
            email: string;
            isAdmin: boolean;
        };
    }>;
    me(request: AuthenticatedRequest): Promise<{
        user: {
            id: number;
            email: string;
            name: string;
            isAdmin: boolean;
        };
    }>;
}
export {};
