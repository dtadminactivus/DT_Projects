import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserRole } from '@prisma/client';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  
  @Public()
  @Post('login')
  login(@Body() body: { email: string}) {
    return this.authService.login(body.email);
  }

  @Public()
  @Post('signup')
  async signup(@Body() body: { email: string, role: string}) {
    return this.authService.signup(body.email, body.role as UserRole);
  }
  
  @Public()
  @Post('verify-otp')
  verifyOTP(@Body() body: { email: string, otp: string}) {
    return this.authService.verifyOTP(body.email, body.otp);
  }

  @Public()
  @Post('invite-user')
  inviteUser(@Body('email') email: string) {
    return this.authService.inviteUser(email);
  }
}
