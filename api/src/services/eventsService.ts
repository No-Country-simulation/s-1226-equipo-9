import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generateEvents = async () => {
  const currentDate = new Date();
  const events = [];

  const healthRecords = await prisma.healthRecord.findMany({
    where: {
      nextDueDate: {
        gte: currentDate,
      },
    },
  });

  healthRecords.forEach(record => {
    const event = {
      date: record.nextDueDate,
      category: 'Health Record',
      petId: record.petId,
    };

    events.push(event);
  });

  const nutritionPlans = await prisma.nutritionPlan.findMany({
    where: {
      reminderActive: true,
    },
  });

  nutritionPlans.forEach(plan => {
    plan.feedingTimes.forEach(time => {
      const event = {
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), time.split(':')[0], time.split(':')[1]),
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
