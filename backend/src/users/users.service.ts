import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from './user.schema';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async onModuleInit() {
    await this.seedUsers();
  }

  async seedUsers() {
    const mockUsers = [
      { email: 'patient@demo.com', password: 'patient123', name: 'Alice Johnson', role: UserRole.PATIENT },
      { email: 'john@demo.com', password: 'john123', name: 'John Smith', role: UserRole.PATIENT },
      { email: 'insurer@demo.com', password: 'insurer123', name: 'Sarah Connor', role: UserRole.INSURER },
      { email: 'admin@demo.com', password: 'admin123', name: 'Admin User', role: UserRole.INSURER },
    ];

    for (const user of mockUsers) {
      const exists = await this.userModel.findOne({ email: user.email });
      if (!exists) {
        const hashed = await bcrypt.hash(user.password, 10);
        await this.userModel.create({ ...user, password: hashed });
        console.log(`✅ Seeded user: ${user.email}`);
      }
    }
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }
}
