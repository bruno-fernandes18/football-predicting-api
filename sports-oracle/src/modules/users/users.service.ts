/**
 * @file users.service.ts
 * @description User domain service. Delegates data access to the repository layer.
 * Follows Repository Pattern for data access abstraction.
 */

import { Injectable }      from "@nestjs/common";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  constructor(private readonly usersRepo: UsersRepository) {}

  async findByEmail(email: string) {
    return this.usersRepo.findByEmail(email);
  }

  async findByUsername(username: string) {
    return this.usersRepo.findByUsername(username);
  }

  async findById(id: string) {
    return this.usersRepo.findById(id);
  }

  async create(data: { email: string; username: string; passwordHash: string }) {
    return this.usersRepo.create(data);
  }
}