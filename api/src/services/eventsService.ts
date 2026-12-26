import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generateEvents = async () => {
  const currentDate = new Date();
  const events: { date: Date; category: string; petId: string }[] = [];

  const healthRecords = await prisma.healthRecord.findMany({
    where: {
      nextDueDate: {
        gte: currentDate,
      },
    },
  });

  healthRecords.forEach(record => {
    if (record.nextDueDate) {
      events.push({
        date: record.nextDueDate,
        category: 'Health Record',
        petId: record.petId,
      });
    }
  });

  const nutritionPlans = await prisma.nutritionPlan.findMany();

  nutritionPlans.forEach(plan => {
    plan.feedingTimes.forEach(time => {
      const event = {
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), Number(time.split(':')[0]), Number(time.split(':')[1])),
        category: 'Nutrition',
        petId: plan.petId,
      };

      events.push(event);
    });
  });

  const uniqueEvents = events.filter((event, index, self) =>
    index === self.findIndex(t => (
      t.date === event.date &&
      t.category === event.category &&
      t.petId === event.petId
    ))
  );

  return uniqueEvents;
};

