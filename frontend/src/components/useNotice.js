import { useCallback, useRef, useState } from 'react';

/** State helper for <Notice>: const [notice, notify, closeNotice] = useNotice(); */
export const useNotice = () => {
  const [notice, setNotice] = useState(null);
  const seq = useRef(0);
  const notify = useCallback((n) => {
    seq.current += 1;
    setNotice({ ...n, id: seq.current });
  }, []);
  const close = useCallback(() => setNotice(null), []);
  return [notice, notify, close];
};
