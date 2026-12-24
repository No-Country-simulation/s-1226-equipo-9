import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import prisma from '../lib/prisma';

const getPets = async (req: Request, res: Response) => {
  const pets = await prisma.pet.findMany({
    where: {
      ownerId: req.user.id,
    },
  });
  res.status(200).json(pets);
};

const createPet = async (req: Request, res: Response) => {
  const { name, species, breed, age, weight, photoUrl } = req.body;
  const newPet = await prisma.pet.create({
    data: {
      name,
      species,
      breed,
      age,
      weight,
      photoUrl,
      ownerId: req.user.id,
    },
  });
  res.status(201).json(newPet);
};

const updatePet = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, species, breed, age, weight, photoUrl } = req.body;
  const updatedPet = await prisma.pet.update({
    where: {
      id,
    },
    data: {
      name,
      species,
      breed,
      age,
      weight,
      photoUrl,
    },
  });
  res.status(200).json(updatedPet);
};

const deletePet = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.pet.delete({
    where: {
      id,
    },
  });
  res.status(204).send();
};

export { getPets, createPet, updatePet, deletePet };
