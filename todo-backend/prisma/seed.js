const { PrismaClient } = require('../src/generated/prisma');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Tạo user mẫu
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: '$2a$10$example_hashed_password'
    },
  });

  console.log('✅ Created user:', user);

  // Tạo task group mẫu
  const taskGroup = await prisma.taskGroup.create({
    data: {
      name: 'Work',
      userId: user.id,
    },
  });

  console.log('✅ Created task group:', taskGroup);

  // Tạo task mẫu
  const task = await prisma.task.create({
    data: {
      title: 'Complete project setup',
      description: 'Setup database and backend API',
      status: 'todo',
      priority: 'high',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      groupId: taskGroup.id,
      userId: user.id,
    },
  });

  console.log('✅ Created task:', task);

  // Tạo reminder mẫu
  const reminder = await prisma.reminder.create({
    data: {
      taskId: task.id,
      remindAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // 6 days from now
      type: 'd1', // 1 day before deadline
    },
  });

  console.log('✅ Created reminder:', reminder);

  // Tạo history mẫu
  const history = await prisma.taskHistory.create({
    data: {
      taskId: task.id,
      action: 'CREATE',
      oldValue: null,
      newValue: JSON.stringify(task),
    },
  });

  console.log('✅ Created history:', history);

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
