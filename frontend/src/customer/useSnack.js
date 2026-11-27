import { useCallback, useRef, useState } from 'react';

/** State helper for <Snackbar>: const [snack, showSnack, closeSnack] = useSnack(); */
export const useSnack = () => {
  const [snack, setSnack] = useState(null);
  const seq = useRef(0);
  const show = useCallback((s) => {
    seq.current += 1;
    setSnack({ ...s, id: seq.current });
  }, []);
  const close = useCallback(() => setSnack(null), []);
  return [snack, show, close];
};
