import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  login(@Body('email') email: string) {
    return this.authService.login(email);
  }

  @Public()
  @Post('signup')
  async signup(@Body() body: { email: string, role: string}) {
    return this.authService.signup(body);
  }

  @Public()
  @Post('verify-otp')
  verifyOTP(@Body('email') email: string, @Body('otp') otp: string) {
    return this.authService.verifyOTP(email, otp);
  }

  @Public()
  @Post('invite-user')
  inviteUser(@Body('email') email: string) {
    return this.authService.inviteUser(email);
  }
}
