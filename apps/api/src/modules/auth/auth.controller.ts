import { Controller, Get, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { JamiAuthGuard } from './guards/jami-auth.guard';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { Request } from 'express';

@Controller('v1/auth')
export class AuthController {
  constructor(private prisma: PrismaService) {}
  
  @Get('me')
  @UseGuards(JamiAuthGuard)
  async getMe(@Req() request: Request) {
    const ctx = (request as any).jamiContext;
    let displayName = 'System User';

    if (ctx?.personId) {
      const p = await this.prisma.person.findUnique({
        where: { id: ctx.personId },
        select: { fullName: true }
      });
      if (p) displayName = p.fullName;
    }

    return {
      status: 'AUTHENTICATED',
      context: ctx || null,
      displayName,
      message: 'Active development or session context is valid.',
    };
  }

  @Get('personas')
  async getDemoPersonas() {
    // SECURITY: This endpoint is only for Demo/Development purposes.
    // In a real production build, this would be disabled or strictly firewalled.
    if (process.env.NODE_ENV === 'production') {
       throw new ForbiddenException('Demo personas are not available in production.');
    }

    // Return all users in dev mode so any created identities are visible
    const users = await this.prisma.user.findMany({
      where: {
        status: 'ACTIVE'
      },
      include: {
        person: {
          select: {
            fullName: true,
            personType: true,
          }
        },
        userRoles: {
          include: {
            role: {
              select: {
                name: true,
                roleType: true
              }
            }
          }
        }
      },
      take: 20 // Safety limit for login persona selection
    });

    return users.map(u => ({
      userId: u.id,
      personId: u.personId,
      companyId: '00000000-0000-0000-0000-0000000000c0', // Shared Demo Company
      tenantId: u.tenantId,
      displayName: u.person.fullName,
      email: u.email,
      roles: u.userRoles.map(ur => ur.role.name),
    }));
  }
}
