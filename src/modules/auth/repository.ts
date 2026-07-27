import { eq } from "drizzle-orm";
import type { Database } from "../../db/index.js";
import { users, type NewUser, type User } from "../../models/users.js";

export class AuthRepository {
  constructor(private readonly db: Database) {}

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async create(data: NewUser): Promise<User> {
    const [user] = await this.db.insert(users).values(data).returning();
    if (!user) {
      throw new Error("Failed to create user");
    }
    return user;
  }
}
