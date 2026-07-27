import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Claim, ClaimDocument, ClaimStatus } from './claim.schema';
import { CreateClaimDto, UpdateClaimDto, FilterClaimsDto } from './claims.dto';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectModel(Claim.name) private claimModel: Model<ClaimDocument>,
  ) {}

  async create(
    dto: CreateClaimDto,
    patientId: string,
    file?: Express.Multer.File,
  ): Promise<ClaimDocument> {
    const claim = new this.claimModel({
      ...dto,
      patientId,
      submissionDate: new Date(),
      documentPath: file ? `/uploads/${file.filename}` : null,
      documentName: file ? file.originalname : null,
    });
    return claim.save();
  }

  async findAllByPatient(patientId: string): Promise<ClaimDocument[]> {
    return this.claimModel
      .find({ patientId })
      .sort({ submissionDate: -1 })
      .exec();
  }

  async findAll(filters: FilterClaimsDto): Promise<ClaimDocument[]> {
    const query: any = {};

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.dateFrom || filters.dateTo) {
      query.submissionDate = {};
      if (filters.dateFrom) {
        query.submissionDate.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        const to = new Date(filters.dateTo);
        to.setHours(23, 59, 59, 999);
        query.submissionDate.$lte = to;
      }
    }

    if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
      query.claimAmount = {};
      if (filters.minAmount !== undefined) {
        query.claimAmount.$gte = filters.minAmount;
      }
      if (filters.maxAmount !== undefined) {
        query.claimAmount.$lte = filters.maxAmount;
      }
    }

    return this.claimModel
      .find(query)
      .populate('patientId', 'name email')
      .sort({ submissionDate: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ClaimDocument> {
    const claim = await this.claimModel
      .findById(id)
      .populate('patientId', 'name email')
      .exec();
    if (!claim) throw new NotFoundException('Claim not found');
    return claim;
  }

  async findOneForPatient(id: string, patientId: string): Promise<ClaimDocument> {
    const claim = await this.claimModel.findById(id).exec();
    if (!claim) throw new NotFoundException('Claim not found');
    if (claim.patientId.toString() !== patientId) {
      throw new ForbiddenException('Access denied');
    }
    return claim;
  }

  async update(id: string, dto: UpdateClaimDto): Promise<ClaimDocument> {
    const claim = await this.claimModel
      .findByIdAndUpdate(id, { ...dto }, { new: true })
      .exec();
    if (!claim) throw new NotFoundException('Claim not found');
    return claim;
  }

  async getStats() {
    const total = await this.claimModel.countDocuments();
    const pending = await this.claimModel.countDocuments({ status: ClaimStatus.PENDING });
    const approved = await this.claimModel.countDocuments({ status: ClaimStatus.APPROVED });
    const rejected = await this.claimModel.countDocuments({ status: ClaimStatus.REJECTED });
    const totalAmountResult = await this.claimModel.aggregate([
      { $group: { _id: null, total: { $sum: '$claimAmount' } } },
    ]);
    const totalAmount = totalAmountResult[0]?.total || 0;

    return { total, pending, approved, rejected, totalAmount };
  }
}
