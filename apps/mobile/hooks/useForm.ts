import { useState } from 'react';

type Validators<T> = { [K in keyof T]: (value: T[K]) => string | undefined };
type Errors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(
  initialValues: T,
  validators: Validators<T>,
  onSuccess: (values: T) => Errors<T> | undefined,
) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [submissionErrors, setSubmissionErrors] = useState<Errors<T>>({});
  const [submitted, setSubmitted] = useState(false);

  function handleChange<K extends keyof T>(field: K, value: T[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setSubmissionErrors({});
    if (submitted) {
      setErrors((current) => ({ ...current, [field]: validators[field](value) }));
    }
  }

  function handleSubmit() {
    const nextErrors: Errors<T> = {};
    for (const field of Object.keys(validators) as (keyof T)[]) {
      const error = validators[field](values[field]);
      if (error) nextErrors[field] = error;
    }
    setSubmitted(true);
    setErrors(nextErrors);
    setSubmissionErrors(Object.keys(nextErrors).length === 0 ? (onSuccess(values) ?? {}) : {});
  }

  return { values, errors: { ...errors, ...submissionErrors }, handleChange, handleSubmit };
}
