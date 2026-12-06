export class PrismaService {
  user = {
    findUnique: () => null,
    create: () => null,
    update: () => null,
    delete: () => null,
    count: () => 0,
    groupBy: () => [],
  };
  refreshToken = {
    findUnique: () => null,
    create: () => null,
    update: () => null,
    updateMany: () => null,
    delete: () => null,
  };
  application = {
    create: () => null,
    findMany: () => [],
    findUnique: () => null,
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  company = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  contact = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  task = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  reminder = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  document = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  note = {
    findUnique: () => null,
    create: () => null,
    findMany: () => [],
    update: () => null,
    delete: () => null,
    count: () => 0,
  };
  applicationStageHistory = {
    create: () => null,
    findMany: () => [],
    count: () => 0,
  };
  report = {
    create: () => null,
    findMany: () => [],
    count: () => 0,
  };
  $transaction = (callback: any) => callback(this);
  $connect = async () => undefined;
  $disconnect = async () => undefined;
}
