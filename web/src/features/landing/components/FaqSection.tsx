import { SectionHeading } from './SectionHeading';

const QUESTIONS = [
  {
    question: '¿Tengo que instalar algo?',
    answer: 'No, la abres desde el navegador de tu celular o computadora.',
  },
  {
    question: '¿Puedo agregar más de una mascota?',
    answer: 'Sí, cada una tiene su perfil, su historial y su alimentación.',
  },
  {
    question: '¿Cómo me llegan los recordatorios?',
    answer: 'Dentro de la app, en la campana de avisos y en el calendario.',
  },
  {
    question: '¿Y si no sé cuándo toca la próxima dosis?',
    answer: 'Guarda la vacuna sin ese dato y agrégalo cuando lo tengas.',
  },
];

export function FaqSection() {
  return (
    <section id="preguntas" className="bg-background">
      <div className="mx-auto max-w-[77.5rem] px-4 pb-14 pt-14 lg:px-5 lg:pb-28 lg:pt-28">
        <SectionHeading
          title="Preguntas frecuentes"
          text="Resuelve tus dudas antes de empezar."
        />
        <dl className="mt-8 grid gap-3 md:grid-cols-2 lg:mt-14 lg:gap-6">
          {QUESTIONS.map(({ question, answer }) => (
            <div
              key={question}
              className="rounded-2xl border border-border bg-white p-5 lg:rounded-3xl lg:p-7"
            >
              <dt className="font-bold tracking-tight lg:text-xl">{question}</dt>
              <dd className="mt-2 leading-relaxed text-muted-foreground">
                {answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
