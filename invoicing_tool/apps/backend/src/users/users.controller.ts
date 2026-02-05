import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreatePersonDto, CreateVendorDto } from './dto/person.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly UsersService: UsersService) {}

  @Get()
  async getUsers(@Req() req) {
    return this.UsersService.getUsers(req);
  }

  @Get('person')
  async getPersons(@Req() req) {
    return this.UsersService.getPersons(req);
  }

  @Get('vendors')
  async getVendors(@Req() req) {
    return this.UsersService.getVendors(req);
  }

  @Post('person')
  async addPerson(@Body() createPersonDto: CreatePersonDto) {
    return this.UsersService.createPerson(createPersonDto);
  }

  @Post('vendors')
  async addVendors(@Body() createVendorDto: CreateVendorDto) {
    return this.UsersService.createVendors(createVendorDto);
  }

  @Get(':id')
  async getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.UsersService.getUserById(id);
  }

  @Patch(':id')
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.UsersService.updateUser(id, updateUserDto);
  }
}
