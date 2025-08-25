import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Observable } from "rxjs";


@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private jwtService: JwtService){}
    async canActivate(context: ExecutionContext): Promise<boolean>  {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);
        if (!token) {
            throw new UnauthorizedException('Token is missing');
        } try {
            const payload = await this.jwtService.verifyAsync(token, {
                secret: `${process.env.JWT_SECRET}`
            });
            request['user'] = payload;
        } catch {
            throw new UnauthorizedException('Check token failed!')
        }
        return true;
    }


    private extractTokenFromHeader(requset: any): string | undefined{
        const [type, token] = requset.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}