export type Event = { id: string; title: string; date: string; type: string };

export const generateEvents = async (): Promise<Event[]> => {
  // Simulación de generación de eventos
  return [
    {
      id: 'event-001',
      title: 'Vaccination',
      date: '2023-10-01T10:00:00Z',
      type: 'VACCINE',
    },
    {
      id: 'event-002',
      title: 'Deworming',
      date: '2023-10-05T10:00:00Z',
      type: 'DEWORMING',
    },
  ];
};

