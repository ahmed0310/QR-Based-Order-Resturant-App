import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CameraOff, ScanLine } from 'lucide-react';
import { api } from '../../customer/helpers';
import { CenterState, ErrorNote, OutlineButton, PrimaryButton } from '../../components/customer/ui';

/* Pull the table id out of a scanned QR (".../table/<id>?scan=1") */
const tableFromQr = (text) => {
  try {
    const url = new URL(text, window.location.origin);
    const m = url.pathname.match(/\/table\/([^/?#]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
};

/**
 * In-app QR scanner, reached from "Scan QR Code Again".
 * Figma "App-wide – Camera Permission Denied": if the camera is off (or the
 * browser can't decode QR codes), the customer types the 6-character table
 * code printed under the QR instead.
 */
const ScanTable = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [state, setState] = useState('starting'); // starting | scanning | denied | unsupported
  const [attempt, setAttempt] = useState(0);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const open = useCallback((qr) => navigate(`/table/${encodeURIComponent(qr)}?scan=1`, { replace: true }), [navigate]);

  useEffect(() => {
    let stream;
    let timer;
    let stopped = false;
    const start = async () => {
      if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
        setState('unsupported');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      } catch {
        if (!stopped) setState('denied');
        return;
      }
      if (stopped) return stream.getTracks().forEach((t) => t.stop());
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play().catch(() => {});
      setState('scanning');
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const tick = async () => {
        if (stopped) return;
        try {
          const found = await detector.detect(video);
          const qr = found.map((f) => tableFromQr(f.rawValue)).find(Boolean);
          if (qr) return open(qr);
        } catch {
          /* frame not ready yet */
        }
        timer = setTimeout(tick, 250);
      };
      tick();
    };
    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt, open]);

  const submitCode = async (e) => {
    e.preventDefault();
    const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length !== 6) {
      setError('Table codes have 6 characters, e.g. AK7Q2M.');
      return;
    }
    setChecking(true);
    setError('');
    try {
      const { qrCode } = await api(`/api/customer/code/${clean}`);
      open(qrCode);
    } catch (err) {
      setError(err.message);
      setChecking(false);
    }
  };

  const codeForm = (
    <form onSubmit={submitCode} className="w-full flex flex-col gap-3 text-left">
      <label className="flex flex-col gap-2">
        <span className="text-[13px] font-medium text-white">Table code</span>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={8}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. AK7Q2M"
          aria-invalid={error ? true : undefined}
          className="h-12 rounded-3xl border border-c-line-2 bg-white/[0.03] px-5 text-[16px] tracking-[2px] text-white placeholder:tracking-normal placeholder:text-c-grey outline-none focus:border-c-primary"
        />
      </label>
      <ErrorNote>{error}</ErrorNote>
      <OutlineButton type="submit" disabled={checking}>
        {checking ? 'Checking…' : 'Continue with Code'}
      </OutlineButton>
    </form>
  );

  return (
    <div className="min-h-dvh bg-[#0b0b0b] font-inter text-white antialiased">
      <main className="relative mx-auto max-w-[430px] min-h-dvh bg-c-bg px-6 flex flex-col">
        {state === 'denied' || state === 'unsupported' ? (
          <CenterState
            icon={CameraOff}
            tone="danger"
            title={state === 'denied' ? 'Camera access is off' : 'Scan with your camera app'}
            actions={
              <>
                {state === 'denied' && <PrimaryButton onClick={() => setAttempt((n) => n + 1)}>Try Camera Again</PrimaryButton>}
                <p className="text-[13px] text-c-grey">— or —</p>
                {codeForm}
              </>
            }
          >
            {state === 'denied'
              ? 'To scan your table’s QR code, allow camera access in your browser settings. Or type the 6-letter code printed under the QR code instead.'
              : 'This browser can’t scan QR codes here. Point your phone’s camera app at the QR code on your table, or type the 6-letter code printed under it.'}
          </CenterState>
        ) : (
          <div className="flex-1 flex flex-col items-center gap-5 py-10 animate-fadeIn">
            <h1 className="font-display font-bold text-[24px] leading-[30px]">Scan your table’s QR code</h1>
            <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-black border border-c-line">
              <video ref={videoRef} muted playsInline className="size-full object-cover" />
              <div className="absolute inset-10 rounded-2xl border-2 border-c-primary/80 pointer-events-none" />
              {state === 'starting' && (
                <p className="absolute inset-0 flex items-center justify-center gap-2 text-c-grey text-[14px]">
                  <ScanLine className="size-5" /> Starting camera…
                </p>
              )}
            </div>
            <p className="text-[14px] text-c-grey text-center">Hold the QR code inside the frame. Can’t scan? Type the code instead.</p>
            {codeForm}
          </div>
        )}
      </main>
    </div>
  );
};

export default ScanTable;
