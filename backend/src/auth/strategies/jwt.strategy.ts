import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtPayload } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret', 'change-this'),
      issuer: 'geovision-enterprise',
      audience: 'geovision-client',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
        deletedAt: true,
        organizations: {
          select: {
            role: true,
            organizationId: true,
            isOwner: true,
          },
        },
      },
    });

    if (!user || user.deletedAt || user.status === 'SUSPENDED') {
      throw new UnauthorizedException('User account is not active');
    }

    return {
      ...user,
      sub: user.id,
      sessionId: payload.sessionId,
    };
  }
}
