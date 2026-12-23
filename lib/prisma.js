import { PrismaClient } from '@prisma/client';

// Geliştirmede hot-reload sırasında yeni bağlantı havuzları açılmasın diye tek örnek saklanır.
export const prisma = globalThis.prismaInstance ?? new PrismaClient({ log: ['error'] });
globalThis.prismaInstance = prisma;

export default prisma;
