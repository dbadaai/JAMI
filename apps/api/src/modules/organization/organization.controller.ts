import { Controller, Get, Post, Body, Param, UseGuards, Request, Patch, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationService } from './organization.service';
import { JamiAuthGuard } from '../auth/guards/jami-auth.guard';
import { 
  CreateCompanyDto, 
  CreateDepartmentDto, 
  CreatePersonDto, 
  CreateSiteDto, 
  CreateTeamDto 
} from './dto/organization.dto';

@ApiTags('Organization')
@Controller({ path: 'organization', version: '1' })
@UseGuards(JamiAuthGuard)
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Post('companies')
  @ApiOperation({ summary: 'Create a new company' })
  createCompany(@Request() req, @Body() dto: CreateCompanyDto) {
    return this.orgService.createCompany(req.jamiContext.tenantId, dto);
  }

  @Get('companies')
  @ApiOperation({ summary: 'Get all companies in tenant' })
  getCompanies(@Request() req) {
    return this.orgService.getCompanies(req.jamiContext.tenantId);
  }

  @Patch('companies/:id')
  @ApiOperation({ summary: 'Update company' })
  updateCompany(@Request() req, @Param('id') id: string, @Body() dto: any) {
    return this.orgService.updateCompany(req.jamiContext.tenantId, id, dto);
  }

  @Delete('companies/:id')
  @ApiOperation({ summary: 'Delete company' })
  deleteCompany(@Request() req, @Param('id') id: string) {
    return this.orgService.deleteCompany(req.jamiContext.tenantId, id);
  }

  @Post('departments')
  @ApiOperation({ summary: 'Create a new department' })
  createDepartment(@Request() req, @Body() dto: CreateDepartmentDto) {
    return this.orgService.createDepartment(req.jamiContext.tenantId, dto);
  }

  @Get('departments')
  @ApiOperation({ summary: 'Get all departments in tenant' })
  getDepartments(@Request() req) {
    return this.orgService.getDepartments(req.jamiContext.tenantId);
  }

  @Patch('departments/:id')
  @ApiOperation({ summary: 'Update department' })
  updateDepartment(@Request() req, @Param('id') id: string, @Body() dto: any) {
    return this.orgService.updateDepartment(req.jamiContext.tenantId, id, dto);
  }

  @Delete('departments/:id')
  @ApiOperation({ summary: 'Delete department' })
  deleteDepartment(@Request() req, @Param('id') id: string) {
    return this.orgService.deleteDepartment(req.jamiContext.tenantId, id);
  }

  @Post('sites')
  @ApiOperation({ summary: 'Create a new site' })
  createSite(@Request() req, @Body() dto: CreateSiteDto) {
    return this.orgService.createSite(req.jamiContext.tenantId, dto);
  }

  @Get('sites')
  @ApiOperation({ summary: 'Get all sites in tenant' })
  getSites(@Request() req) {
    return this.orgService.getSites(req.jamiContext.tenantId);
  }

  @Patch('sites/:id')
  @ApiOperation({ summary: 'Update site' })
  updateSite(@Request() req, @Param('id') id: string, @Body() dto: any) {
    return this.orgService.updateSite(req.jamiContext.tenantId, id, dto);
  }

  @Delete('sites/:id')
  @ApiOperation({ summary: 'Delete site' })
  deleteSite(@Request() req, @Param('id') id: string) {
    return this.orgService.deleteSite(req.jamiContext.tenantId, id);
  }

  @Post('teams')
  @ApiOperation({ summary: 'Create a new team' })
  createTeam(@Request() req, @Body() dto: CreateTeamDto) {
    return this.orgService.createTeam(req.jamiContext.tenantId, dto);
  }

  @Get('teams')
  @ApiOperation({ summary: 'Get all teams in tenant' })
  getTeams(@Request() req) {
    return this.orgService.getTeams(req.jamiContext.tenantId);
  }

  @Patch('teams/:id')
  @ApiOperation({ summary: 'Update team' })
  updateTeam(@Request() req, @Param('id') id: string, @Body() dto: any) {
    return this.orgService.updateTeam(req.jamiContext.tenantId, id, dto);
  }

  @Delete('teams/:id')
  @ApiOperation({ summary: 'Delete team' })
  deleteTeam(@Request() req, @Param('id') id: string) {
    return this.orgService.deleteTeam(req.jamiContext.tenantId, id);
  }

  @Post('people')
  @ApiOperation({ summary: 'Add a new person to organization' })
  createPerson(@Request() req, @Body() dto: CreatePersonDto) {
    return this.orgService.createPerson(req.jamiContext.tenantId, dto);
  }

  @Get('people')
  @ApiOperation({ summary: 'Get all people in tenant' })
  getPeople(@Request() req) {
    return this.orgService.getPeople(req.jamiContext.tenantId);
  }

  @Get('people/:id')
  @ApiOperation({ summary: 'Get person details' })
  getPerson(@Request() req, @Param('id') id: string) {
    return this.orgService.getPerson(req.jamiContext.tenantId, id);
  }

  @Patch('people/:id')
  @ApiOperation({ summary: 'Update person' })
  updatePerson(@Request() req, @Param('id') id: string, @Body() dto: any) {
    return this.orgService.updatePerson(req.jamiContext.tenantId, id, dto);
  }

  @Delete('people/:id')
  @ApiOperation({ summary: 'Delete person' })
  deletePerson(@Request() req, @Param('id') id: string) {
    return this.orgService.deletePerson(req.jamiContext.tenantId, id);
  }
}
