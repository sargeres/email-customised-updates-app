import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a demo user
  const hashedPassword = await bcrypt.hash('demo123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      password: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      emailVerified: true,
      isActive: true,
    },
  });

  console.log('✅ Created demo user:', user.email);

  // Create sample interests
  const interests = [
    {
      userId: user.id,
      topic: 'AI',
      subtopic: '3D Rendering',
      keywords: ['neural rendering', 'NeRF', 'gaussian splatting', '3D reconstruction'],
      isActive: true,
    },
    {
      userId: user.id,
      topic: 'Machine Learning',
      subtopic: 'Computer Vision',
      keywords: ['object detection', 'image segmentation', 'deep learning'],
      isActive: true,
    },
    {
      userId: user.id,
      topic: 'Web Development',
      subtopic: null,
      keywords: ['React', 'TypeScript', 'Node.js', 'full-stack'],
      isActive: true,
    },
  ];

  for (const interest of interests) {
    await prisma.interest.upsert({
      where: {
        id: `${user.id}-${interest.topic}-${interest.subtopic || 'none'}`,
      },
      update: {},
      create: interest,
    });
  }

  console.log('✅ Created sample interests');
  console.log('\n📧 Demo Account Credentials:');
  console.log('   Email: demo@example.com');
  console.log('   Password: demo123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
