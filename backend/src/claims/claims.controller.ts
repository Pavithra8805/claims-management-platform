import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ClaimsService } from './claims.service';
import { CreateClaimDto, UpdateClaimDto, FilterClaimsDto } from './claims.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const multerStorage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
  },
});

@Controller('claims')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ClaimsController {
  constructor(private claimsService: ClaimsService) {}

  // Patient: Submit a claim with optional file
  @Post()
  @Roles('patient')
  @UseInterceptors(FileInterceptor('document', { storage: multerStorage }))
  async create(
    @Body() dto: CreateClaimDto,
    @Request() req,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.claimsService.create(dto, req.user.userId, file);
  }

  // Patient: Get own claims
  @Get('my')
  @Roles('patient')
  async getMyClaiams(@Request() req) {
    return this.claimsService.findAllByPatient(req.user.userId);
  }

  // Insurer: Get all claims with filters
  @Get()
  @Roles('insurer')
  async getAll(@Query() filters: FilterClaimsDto) {
    return this.claimsService.findAll(filters);
  }

  // Insurer: Get stats
  @Get('stats')
  @Roles('insurer')
  async getStats() {
    return this.claimsService.getStats();
  }

  // Both: Get single claim
  @Get(':id')
  async getOne(@Param('id') id: string, @Request() req) {
    if (req.user.role === 'patient') {
      return this.claimsService.findOneForPatient(id, req.user.userId);
    }
    return this.claimsService.findOne(id);
  }

  // Insurer: Update claim status
  @Patch(':id')
  @Roles('insurer')
  async update(@Param('id') id: string, @Body() dto: UpdateClaimDto) {
    return this.claimsService.update(id, dto);
  }
}
