import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./repositories/database";

const { email, name, password } = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((email) => email.toLowerCase()),
    name: z.string().trim().min(1),
    password: z
      .string()
      .min(10)
      .refine((password) => Buffer.byteLength(password) <= 72),
  })
  .parse({
    email: process.env.BOOTSTRAP_EMAIL,
    name: process.env.BOOTSTRAP_NAME,
    password: process.env.BOOTSTRAP_PASSWORD,
  });

try {
  await prisma.$transaction(
    async (tx) => {
      if (await tx.profile.count({ where: { role: "admin" } })) {
        throw new Error(
          "An admin already exists. Use the Users screen to add accounts.",
        );
      }
      await tx.user.create({
        data: {
          email,
          passwordHash: await bcrypt.hash(password, 12),
          profile: { create: { fullName: name, role: "admin" } },
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
  console.info("Initial admin created.");
} finally {
  await prisma.$disconnect();
}
