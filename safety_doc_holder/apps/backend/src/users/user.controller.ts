import { Controller, Get, Patch, Body, Param, ParseIntPipe, Req  } from '@nestjs/common';
import { UsersService } from './user.service';
import { User } from './user.schema';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getAllUsers(@Req() req) {
    return this.usersService.getAllUsers(req);
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @Patch(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto
  ) {
    return this.usersService.updateUser(id, updateUserDto);
  }
}
