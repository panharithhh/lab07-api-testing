import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private readonly adminEmail = 'admin@orderzone.net';
  private readonly adminPassword = 'secret';

  constructor(private readonly jwt: JwtService) {}

  login(email: string, password: string): { access_token: string } {
    if (email !== this.adminEmail || password !== this.adminPassword) {
      throw new UnauthorizedException('invalid credentials');
    }
    const access_token = this.jwt.sign({ sub: email, role: 'admin' });
    return { access_token };
  }
}
