import { useCallback, useEffect, useState } from 'react';

import { apiRequest } from '../api/client';

type FetchState<T> = {
  path: string;
  attempt: number;
  data: T | null;
  error: string | null;
  loading: boolean;
};

export function useFetch<T>(path: string, { keepDataWhileLoading = false } = {}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FetchState<T>>({
    path,
    attempt,
    data: null,
    error: null,
    loading: true,
  });
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    apiRequest<T>(path, controller.signal).then(
      (data) => {
        if (active) setState({ path, attempt, data, error: null, loading: false });
      },
      (error: unknown) => {
        if (active)
          setState({
            path,
            attempt,
            data: null,
            error: error instanceof Error ? error.message : 'Не удалось загрузить данные.',
            loading: false,
          });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [path, attempt]);

  return {
    ...(state.path === path && state.attempt === attempt
      ? state
      : {
          data: keepDataWhileLoading && state.path === path ? state.data : null,
          error: null,
          loading: true,
        }),
    retry,
  };
}
