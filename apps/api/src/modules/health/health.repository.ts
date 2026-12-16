import { prisma } from '../../db/prisma.ts'

export async function pingDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`
}
