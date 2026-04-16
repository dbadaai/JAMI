import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

/**
 * TenantContext represents the multi-tenant context extracted from the request.
 * 
 * IMPORTANT SECURITY NOTE:
 * The current implementation extracts tenant identity from client-supplied headers (x-tenant-id).
 * This is for DEVELOPMENT ONLY and must not be used in production.
 */
export class TenantContext {
  tenantId: string = '';
  companyId: string = '';
  userId?: string;
  personId?: string; // Resolved from User -> Person link
  roles?: string[];
}

export const GetTenantContext = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): TenantContext => {
    const request = ctx.switchToHttp().getRequest();
    
    // AuthGuard guarantees jamiContext is attached securely by now.
    // We strictly proxy this map object. If it doesn't exist, we fall 
    // back to defensive failure (missing guarding upstream).
    
    if (!request.jamiContext) {
      throw new UnauthorizedException('TenantContext was accessed but no identity payload was established. Add @UseGuards(JamiAuthGuard) to this route/controller.');
    }

    return request.jamiContext as TenantContext;
  },
);
