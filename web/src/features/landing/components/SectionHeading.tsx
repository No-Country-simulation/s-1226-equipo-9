interface SectionHeadingProps {
  title: string;
  text?: string;
}

export function SectionHeading({ title, text }: SectionHeadingProps) {
  return (
    <div className="lg:text-center">
      <h2 className="landing-display text-[1.75rem] leading-tight lg:text-[2.6rem]">
        {title}
      </h2>
      {text && (
        <p className="mt-3 leading-relaxed text-muted-foreground lg:mt-4 lg:text-lg">
          {text}
        </p>
      )}
    </div>
  );
}
