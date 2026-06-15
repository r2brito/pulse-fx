import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@pulsefx.local' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'admin123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}

export class RegisterAdminDto {
  @ApiProperty({ example: 'ops@pulsefx.local' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'secure-password', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}

export class LoginResponseDto {
  @ApiProperty()
  accessToken!: string;
}

export class RegisterAdminResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'ops@pulsefx.local' })
  email!: string;

  @ApiProperty({ enum: ['ADMIN'], example: 'ADMIN' })
  role!: string;
}
