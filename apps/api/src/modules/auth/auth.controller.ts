import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import {
  LoginDto,
  LoginResponseDto,
  RegisterAdminDto,
  RegisterAdminResponseDto,
} from '../../common/dto/auth.dto';
import { AuthService } from '../../domain/services/auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login de administrador' })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiUnauthorizedResponse({ description: 'Credenciais inválidas' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }

  @Post('register')
  @UseGuards(AdminAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Registrar novo administrador',
    description: 'Requer JWT de admin existente.',
  })
  @ApiOkResponse({ type: RegisterAdminResponseDto })
  @ApiUnauthorizedResponse({ description: 'Autenticação admin necessária' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado' })
  register(@Body() body: RegisterAdminDto) {
    return this.authService.registerAdmin(body.email, body.password);
  }
}
