import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

export interface DeveloperContextCookie {
  tenantId: string;
  companyId: string;
  personId: string;
}

@Injectable()
export class JamiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Bypass for CORS preflight
    if (request.method === 'OPTIONS') {
      return true;
    }
    // 1. Production JWT / Claims extraction would go here
    // Ex: const token = this.extractTokenFromHeader(request); ... verify(token); ...

    // 2. Local MVP Context extraction via cookie (dev-only fallback)
    const isProd = process.env.NODE_ENV === 'production';
    
    // Extract DEV cookies (if available) - requires parsing the raw cookie header manually since cookie-parser may not be global yet
    let devContext: DeveloperContextCookie | null = null;
    
    const cookieHeader = request.headers.cookie;
    if (cookieHeader) {
      const match = cookieHeader.match(new RegExp('(^| )jami-dev-context=([^;]+)'));
      if (match) {
        try {
           const decoded = decodeURIComponent(match[2]);
           devContext = JSON.parse(decoded) as DeveloperContextCookie;
        } catch (e) {
           console.warn('Failed to parse jami-dev-context cookie');
        }
      }
    }

    // Also support headers explicitly (helpful for cURL/Postman fallback during local test before frontend proxying)
    const headerTenant = request.headers['x-tenant-id'] as string;
    const headerCompany = request.headers['x-company-id'] as string;
    const headerPerson = request.headers['x-person-id'] as string;

    let finalTenant = devContext?.tenantId || headerTenant;
    const finalCompany = devContext?.companyId || headerCompany;
    const finalPerson = devContext?.personId || headerPerson;

    if (!finalTenant && !isProd) {
      console.warn('[JamiAuthGuard] No tenant context found. Falling back to dev-root-tenant.');
      finalTenant = '00000000-0000-0000-0000-000000000000';
    }

    // Normalization Layer: Bridge 'dev-root-tenant' string to the standard UUID
    if (finalTenant === 'dev-root-tenant') {
        finalTenant = '00000000-0000-0000-0000-000000000000';
    }

    let resolvedCompany = finalCompany;
    if (!resolvedCompany && !isProd) {
        resolvedCompany = '00000000-0000-0000-0000-0000000000c0'; // The Widget Group
    }

    let resolvedPerson = finalPerson;
    if (!resolvedPerson && !isProd) {
        resolvedPerson = '00000000-0000-0000-0000-000000000ce0'; // Sarah Chief
    }

    console.log(`[JamiAuthGuard] Resolved Tenant: ${finalTenant}, Company: ${finalCompany}, Person: ${finalPerson}`);

    if (!finalTenant) {
      throw new UnauthorizedException('Authentication missing or invalid.');
    }

    // Attach resolved context onto request securely so decorators trust it
    (request as any).jamiContext = {
      tenantId: finalTenant,
      companyId: resolvedCompany,
      userId: undefined, // pending Identity rollouts
      personId: resolvedPerson,
      roles: [],
      mode: 'DEVELOPMENT'
    };

    return true;
  }
}
