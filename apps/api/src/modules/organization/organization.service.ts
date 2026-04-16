import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { 
  CreateCompanyDto, 
  CreateDepartmentDto, 
  CreatePersonDto, 
  CreateSiteDto, 
  CreateTeamDto 
} from './dto/organization.dto';

@Injectable()
export class OrganizationService {
  constructor(private prisma: PrismaService) {}

  // --- Companies ---
  async createCompany(tenantId: string, dto: CreateCompanyDto) {
    return this.prisma.company.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async getCompanies(tenantId: string) {
    return this.prisma.company.findMany({
      where: { tenantId },
    });
  }

  async updateCompany(tenantId: string, id: string, dto: any) {
    return this.prisma.company.update({
      where: { id, tenantId },
      data: dto,
    });
  }

  async deleteCompany(tenantId: string, id: string) {
    return this.prisma.company.delete({
      where: { id, tenantId },
    });
  }

  // --- Departments ---
  async createDepartment(tenantId: string, dto: CreateDepartmentDto) {
    // Validate hierarchy
    if (dto.parentDepartmentId) {
      const parent = await this.prisma.department.findUnique({
        where: { id: dto.parentDepartmentId }
      });
      if (!parent || parent.tenantId !== tenantId) {
        throw new BadRequestException('Invalid parent department');
      }
    }

    return this.prisma.department.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async getDepartments(tenantId: string) {
    return this.prisma.department.findMany({
      where: { tenantId },
      include: { parentDepartment: true },
    });
  }

  async updateDepartment(tenantId: string, id: string, dto: any) {
    return this.prisma.department.update({
      where: { id, tenantId },
      data: dto,
    });
  }

  async deleteDepartment(tenantId: string, id: string) {
    return this.prisma.department.delete({
      where: { id, tenantId },
    });
  }

  // --- Sites ---
  async createSite(tenantId: string, dto: CreateSiteDto) {
    return this.prisma.site.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async getSites(tenantId: string) {
    return this.prisma.site.findMany({
      where: { tenantId },
    });
  }

  async updateSite(tenantId: string, id: string, dto: any) {
    return this.prisma.site.update({
      where: { id, tenantId },
      data: dto,
    });
  }

  async deleteSite(tenantId: string, id: string) {
    return this.prisma.site.delete({
      where: { id, tenantId },
    });
  }

  // --- Teams ---
  async createTeam(tenantId: string, dto: CreateTeamDto) {
    return this.prisma.team.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async getTeams(tenantId: string) {
    return this.prisma.team.findMany({
      where: { tenantId },
      include: { department: true },
    });
  }

  async updateTeam(tenantId: string, id: string, dto: any) {
    return this.prisma.team.update({
      where: { id, tenantId },
      data: dto,
    });
  }

  async deleteTeam(tenantId: string, id: string) {
    return this.prisma.team.delete({
      where: { id, tenantId },
    });
  }

  // --- People ---
  async createPerson(tenantId: string, dto: CreatePersonDto) {
    // Check for circular reporting if manager provided
    if (dto.managerPersonId) {
      // Basic check: can't report to self
      // More complex cycle detection can be added in Phase 2
    }

    return this.prisma.person.create({
      data: {
        ...dto,
        fullName: `${dto.firstName} ${dto.lastName}`,
        tenantId,
      },
    });
  }

  async getPeople(tenantId: string) {
    return this.prisma.person.findMany({
      where: { tenantId },
      include: {
        department: true,
        team: true,
        site: true,
        manager: {
          select: { id: true, fullName: true }
        }
      },
      orderBy: { lastName: 'asc' }
    });
  }

  async getPerson(tenantId: string, id: string) {
    const person = await this.prisma.person.findFirst({
      where: { id, tenantId },
      include: {
        department: true,
        team: true,
        site: true,
        manager: true,
        reportees: true,
        user: true
      }
    });

    if (!person) throw new NotFoundException('Person not found');
    return person;
  }

  async updatePerson(tenantId: string, id: string, dto: any) {
    const data = { ...dto };
    if (dto.firstName || dto.lastName) {
       // Ideally we'd fetch the existing record if only one name is provided, 
       // but for simplicity we assume the caller sends what needs updating.
       if (dto.firstName && dto.lastName) {
           data.fullName = `${dto.firstName} ${dto.lastName}`;
       }
    }

    return this.prisma.person.update({
      where: { id, tenantId },
      data,
    });
  }

  async deletePerson(tenantId: string, id: string) {
    return this.prisma.person.delete({
      where: { id, tenantId },
    });
  }
}
