import { useEffect, useRef, useState } from "react";

const DURATION_MS = 3500;

export function useSuccessMessage() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const show = (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), DURATION_MS);
    setMessage(text);
  };

  return { message, show };
}
