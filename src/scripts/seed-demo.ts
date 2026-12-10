import { prisma } from '@/lib/prisma'

const DEMO_GROUP_ID = 'final-demo'

async function main() {
  await prisma.group.upsert({
    where: { id: DEMO_GROUP_ID },
    update: {
      name: 'Final Demo',
      information: 'CIS 285 demo group',
      currency: '$',
      currencyCode: 'USD',
      isClosed: false,
    },
    create: {
      id: DEMO_GROUP_ID,
      name: 'Final Demo',
      information: 'CIS 285 demo group',
      currency: '$',
      currencyCode: 'USD',
      isClosed: false,
    },
  })

  await prisma.participant.deleteMany({
    where: {
      groupId: DEMO_GROUP_ID,
      id: {
        notIn: ['final-demo-alex', 'final-demo-blake', 'final-demo-casey'],
      },
    },
  })

  await Promise.all([
    prisma.participant.upsert({
      where: { id: 'final-demo-alex' },
      update: { name: 'Alex', groupId: DEMO_GROUP_ID },
      create: { id: 'final-demo-alex', name: 'Alex', groupId: DEMO_GROUP_ID },
    }),
    prisma.participant.upsert({
      where: { id: 'final-demo-blake' },
      update: { name: 'Blake', groupId: DEMO_GROUP_ID },
      create: { id: 'final-demo-blake', name: 'Blake', groupId: DEMO_GROUP_ID },
    }),
    prisma.participant.upsert({
      where: { id: 'final-demo-casey' },
      update: { name: 'Casey', groupId: DEMO_GROUP_ID },
      create: { id: 'final-demo-casey', name: 'Casey', groupId: DEMO_GROUP_ID },
    }),
  ])

  await prisma.expense.deleteMany({ where: { groupId: DEMO_GROUP_ID } })

  await prisma.expense.create({
    data: {
      id: 'final-demo-expense-dinner',
      groupId: DEMO_GROUP_ID,
      title: 'Team dinner',
      categoryId: 8,
      amount: 9000,
      paidById: 'final-demo-alex',
      paidFor: {
        createMany: {
          data: [
            { participantId: 'final-demo-alex', shares: 1 },
            { participantId: 'final-demo-blake', shares: 1 },
            { participantId: 'final-demo-casey', shares: 1 },
          ],
        },
      },
    },
  })

  await prisma.expense.create({
    data: {
      id: 'final-demo-expense-groceries',
      groupId: DEMO_GROUP_ID,
      title: 'Groceries',
      categoryId: 9,
      amount: 4500,
      paidById: 'final-demo-blake',
      paidFor: {
        createMany: {
          data: [
            { participantId: 'final-demo-alex', shares: 1 },
            { participantId: 'final-demo-blake', shares: 1 },
            { participantId: 'final-demo-casey', shares: 1 },
          ],
        },
      },
    },
  })

  await prisma.expense.create({
    data: {
      id: 'final-demo-expense-museum',
      groupId: DEMO_GROUP_ID,
      title: 'Museum tickets',
      categoryId: 6,
      amount: 3000,
      paidById: 'final-demo-casey',
      paidFor: {
        createMany: {
          data: [
            { participantId: 'final-demo-alex', shares: 1 },
            { participantId: 'final-demo-blake', shares: 1 },
            { participantId: 'final-demo-casey', shares: 1 },
          ],
        },
      },
    },
  })

  console.log(`Seeded demo group ${DEMO_GROUP_ID}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
