import { useRef, useState } from 'react';

type Validators<T> = { [K in keyof T]: (value: T[K]) => string | undefined };
type Errors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(
  initialValues: T,
  validators: Validators<T>,
  onSuccess: (values: T) => Promise<void>,
) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [submissionError, setSubmissionError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inFlight = useRef(false);

  function handleChange<K extends keyof T>(field: K, value: T[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setSubmissionError(undefined);
    if (submitted) {
      setErrors((current) => ({ ...current, [field]: validators[field](value) }));
    }
  }

  async function handleSubmit() {
    if (inFlight.current) return;
    const nextErrors: Errors<T> = {};
    for (const field of Object.keys(validators) as (keyof T)[]) {
      const error = validators[field](values[field]);
      if (error) nextErrors[field] = error;
    }
    setSubmitted(true);
    setErrors(nextErrors);
    setSubmissionError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    inFlight.current = true;
    setSubmitting(true);
    try {
      await onSuccess(values);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Не удалось отправить форму.');
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return { values, errors, submissionError, submitting, handleChange, handleSubmit };
}
