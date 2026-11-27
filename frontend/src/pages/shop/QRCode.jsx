import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Copy, Download, Plus, Printer, QrCode as QrIcon } from 'lucide-react';
import { APP_BASE, apiUrl } from '../../utils/api';
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Spinner, Toast } from '../../components/ui';
import { authHeaders } from '../../utils/format';

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const QRCode = () => {
  const navigate = useNavigate();
  const qrRefs = useRef({});
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await fetch(apiUrl('/api/shop/tables'), { headers: authHeaders() });
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || 'Failed to fetch tables');
        setTables(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTables();
  }, []);

  // Customer entry point – matches the /table/:qrCode route in App.jsx.
  // `?scan=1` marks a fresh scan, which starts a new 3-hour table session.
  const getTableQrUrl = (table) => `${APP_BASE}/table/${table.qrCode}?scan=1`;

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleDownloadQR = (table) => {
    const canvas = qrRefs.current[table._id];
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `table-${table.tableNumber}-qr.png`;
    link.click();
  };

  const handlePrintQR = (table) => {
    const canvas = qrRefs.current[table._id];
    if (!canvas) return;
    const printWindow = window.open('', '', 'height=600,width=600');
    if (!printWindow) {
      setError('Allow pop-ups for this site to print QR codes.');
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>Table ${table.tableNumber} QR Code</title>
          <style>
            body { display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; margin:0; font-family: Inter, Arial, sans-serif; color:#111827; }
            h1 { margin:0 0 4px; font-size:28px; }
            p { margin:0; color:#6b7280; }
            img { margin:24px 0; width:280px; height:280px; }
          </style>
        </head>
        <body>
          <h1>Table ${table.tableNumber}</h1>
          <p>${escapeHtml(table.name)}</p>
          <img src="${canvas.toDataURL('image/png')}" />
          <p>Scan to view the menu and order</p>
          ${table.shortCode ? `<p style="margin-top:10px">Can’t scan? Enter code <strong style="color:#111827;letter-spacing:3px;font-size:18px">${escapeHtml(table.shortCode)}</strong></p>` : ''}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300); // let the data-URL image decode first
  };

  const handleCopyUrl = async (table) => {
    try {
      await navigator.clipboard.writeText(getTableQrUrl(table));
      flash('URL copied to clipboard');
    } catch {
      setError('Could not copy the URL. Please copy it manually: ' + getTableQrUrl(table));
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={QrIcon} title="QR Codes" subtitle="Generate and manage table QR codes" />

      <Alert onClose={() => setError('')}>{error}</Alert>

      {loading ? (
        <Spinner label="Loading QR codes…" />
      ) : tables.length === 0 ? (
        <Card>
          <EmptyState
            icon={QrIcon}
            title="No tables yet"
            description="Each table gets its own QR code. Add a table to generate one."
            action={<Button icon={Plus} onClick={() => navigate('/shop/tables')}>Add Table</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {tables.map((table) => (
            <Card key={table._id} className="p-5 flex flex-col">
              <div className="mb-4">
                <h3 className="text-base font-semibold">{table.name}</h3>
                <p className="text-xs text-ink-2 mt-0.5">Table #{table.tableNumber}</p>
                <p className="text-xs text-ink-2">{table.capacity} seats</p>
              </div>

              <div className="border border-line rounded-[10px] flex items-center justify-center py-6 mb-4">
                <QRCodeCanvas
                  ref={(el) => (qrRefs.current[table._id] = el)}
                  value={getTableQrUrl(table)}
                  size={480}
                  level="H"
                  marginSize={2}
                  fgColor="#111827"
                  style={{ width: 160, height: 160 }}
                  aria-label={`QR code for ${table.name}`}
                />
              </div>

              <div className="bg-subtle rounded-[10px] px-3 py-2.5 mb-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-ink-2">Table code (printed under the QR)</p>
                  <p className="text-[15px] font-mono font-semibold tracking-[3px]">{table.shortCode || '—'}</p>
                </div>
                <p className="text-[11px] font-mono text-ink-3 truncate max-w-[110px]" title={`QR Code ID: ${table.qrCode}`}>
                  {table.qrCode.slice(0, 8)}…
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <Button icon={Download} onClick={() => handleDownloadQR(table)} className="w-full">
                  Download QR
                </Button>
                <Button variant="tint" icon={Printer} onClick={() => handlePrintQR(table)} className="w-full">
                  Print QR
                </Button>
                <Button variant="outline" icon={Copy} onClick={() => handleCopyUrl(table)} className="w-full font-medium">
                  Copy URL
                </Button>
              </div>

              <div className="border-t border-line mt-4 pt-4">
                <Badge tone={table.status === 'occupied' ? 'warning' : 'success'} className="text-[11px]">
                  {table.status === 'occupied' ? 'Occupied' : 'Available'}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
};

export default QRCode;
