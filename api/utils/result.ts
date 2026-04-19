export type Ok<T> = { ok: true; data: T };
export type Err<TErr> = { ok: false; err: TErr };
export type Result<TResult, TErr> = Ok<TResult> | Err<TErr>;

export function ok<T>(data: T): Ok<T> {
  return {
    ok: true,
    data,
  };
}

export function err<TErr>(err: TErr): Err<TErr> {
  return {
    ok: false,
    err,
  };
}

export function resultUpdater<T>(updater: (state: T) => Result<T, unknown>) {
  return (state: T) => {
    const result = updater(state);

    if (result.ok) return result.data;

    return state;
  };
}

export async function withResult<T, TErr = unknown>(
  promise: () => Promise<T>,
): Promise<Result<T, TErr>> {
  try {
    return ok(await promise());
  } catch (e) {
    return err(e as TErr);
  }
}
