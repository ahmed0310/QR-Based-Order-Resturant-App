import { useEffect, useRef, useState } from 'react';
import { Armchair, CheckCircle2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Badge, Button, Card, Dialog, EmptyState, Input, PageHeader, Spinner, Toast } from '../../components/ui';
import { authHeaders } from '../../utils/format';

const EMPTY = { name: '', tableNumber: '', capacity: '' };

const ManageTables = () => {
  const formRef = useRef(null);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [formData, setFormData] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // 'added' | 'updated'
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');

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

  useEffect(() => {
    fetchTables();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openForm = (table = null) => {
    setEditingTable(table);
    setFormData(table ? { name: table.name, tableNumber: table.tableNumber, capacity: table.capacity } : EMPTY);
    setShowForm(true);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTable(null);
    setFormData(EMPTY);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name || !formData.tableNumber || !formData.capacity) {
      setError('All fields are required');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(editingTable ? apiUrl(`/api/shop/tables/${editingTable._id}`) : apiUrl('/api/shop/tables'), {
        method: editingTable ? 'PUT' : 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({
          ...formData,
          tableNumber: parseInt(formData.tableNumber, 10),
          capacity: parseInt(formData.capacity, 10),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to save table');
      setResult(editingTable ? 'updated' : 'added');
      handleCloseForm();
      fetchTables();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(apiUrl(`/api/shop/tables/${toDelete._id}`), { method: 'DELETE', headers: authHeaders() });
      if (!response.ok) throw new Error('Failed to delete table');
      setTables((prev) => prev.filter((t) => t._id !== toDelete._id));
      if (editingTable?._id === toDelete._id) handleCloseForm();
      setToast('Table deleted');
      setTimeout(() => setToast(''), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader
        icon={Armchair}
        title="Manage Tables"
        subtitle="Create and manage restaurant tables"
        actions={
          showForm ? (
            <Button variant="outline" icon={X} onClick={handleCloseForm}>
              Cancel
            </Button>
          ) : (
            <Button icon={Plus} onClick={() => openForm()}>
              Add Table
            </Button>
          )
        }
      />

      <Alert onClose={() => setError('')}>{error}</Alert>

      {showForm && (
        <Card className="p-7 scroll-mt-6 animate-slideDown" ref={formRef}>
          <h2 className="text-lg font-semibold mb-5">{editingTable ? 'Edit Table' : 'Add New Table'}</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input label="Table Name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Window Table" required autoFocus />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input label="Table Number" name="tableNumber" type="number" min="1" value={formData.tableNumber} onChange={handleChange} placeholder="e.g. 7" required />
              <Input label="Capacity (seats)" name="capacity" type="number" min="1" value={formData.capacity} onChange={handleChange} placeholder="e.g. 4" required />
            </div>
            <div className="flex gap-3">
              <Button type="submit" icon={editingTable ? Save : Plus} loading={saving}>
                {editingTable ? 'Update Table' : 'Add Table'}
              </Button>
              <Button variant="outline" onClick={handleCloseForm}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <Spinner label="Loading tables…" />
        ) : tables.length === 0 ? (
          <EmptyState
            icon={Armchair}
            title="No tables yet"
            description="Add a table to generate its QR code for customers."
            action={<Button icon={Plus} onClick={() => openForm()}>Add Table</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-subtle">
                <tr className="text-[11px] font-semibold tracking-wider uppercase text-ink-2">
                  {['Table Name', 'Table #', 'Capacity', 'Status', 'QR Code', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tables.map((t) => (
                  <tr key={t._id} className={`border-t border-line ${editingTable?._id === t._id ? 'bg-brand-tint/40' : ''}`}>
                    <td className="px-5 py-4 text-sm font-medium">{t.name}</td>
                    <td className="px-5 py-4 text-sm text-ink-2">#{t.tableNumber}</td>
                    <td className="px-5 py-4 text-sm text-ink-2">{t.capacity} seats</td>
                    <td className="px-5 py-4">
                      <Badge tone={t.status === 'occupied' ? 'warning' : 'success'} className="text-[11px]">
                        {t.status === 'occupied' ? 'Occupied' : 'Available'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <code className="text-[12px] font-semibold tracking-[2px] text-ink bg-subtle px-2 py-1 rounded" title={`QR Code ID: ${t.qrCode}`}>
                        {t.shortCode || `${t.qrCode?.slice(0, 8)}…`}
                      </code>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button size="xs" variant="outline" icon={Pencil} onClick={() => openForm(t)}>
                          Edit
                        </Button>
                        <Button size="xs" variant="outline-danger" icon={Trash2} onClick={() => setToDelete(t)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(result)}
        onClose={() => setResult(null)}
        icon={CheckCircle2}
        tone="success"
        title={result === 'updated' ? 'Table updated' : 'Table added'}
        description={
          result === 'updated'
            ? 'The table details have been saved.'
            : 'The new table is ready. You can find its QR code on the QR Code page.'
        }
      />
      <Dialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        icon={Trash2}
        tone="danger"
        title={`Delete ${toDelete?.name} (#${toDelete?.tableNumber})?`}
        description={`Its QR code will stop working. Customers who scan it will see “Table not found”.`}
        cancelLabel="Cancel"
        confirmLabel="Delete Table"
        confirmVariant="danger"
        confirmIcon={Trash2}
        onConfirm={handleDelete}
        loading={deleting}
      />
      <Toast message={toast} />
    </div>
  );
};

export default ManageTables;
