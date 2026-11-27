import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Pencil, Plus, Save, ToggleLeft, Trash2, Utensils, X } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Badge, Button, Card, Checkbox, Dialog, EmptyState, Input, Notice, PageHeader, Select, Spinner, TextArea, Toast } from '../../components/ui';
import { useNotice } from '../../components/useNotice';
import { authHeaders, formatPKR } from '../../utils/format';

const CATEGORIES = ['drink', 'starter', 'main', 'dessert', 'snack', 'combo', 'other'];
const EMPTY = { name: '', price: '', category: 'main', description: '', image: '', allergens: '', isVeg: true };
const UNDO_MS = 6000;

/* Figma S-04 "Add Item Validation Errors" – same rules as the API */
const validateItem = (d) => {
  const errs = {};
  const name = d.name.trim();
  if (name.length < 2 || name.length > 40) errs.name = 'Enter an item name (2–40 characters).';
  const price = Number(d.price);
  if (d.price === '' || !Number.isFinite(price) || price < 50 || price > 50000) errs.price = 'Price must be between PKR 50 and PKR 50,000.';
  if (!CATEGORIES.includes(d.category)) errs.category = 'Choose a category.';
  return errs;
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const ManageMenu = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [result, setResult] = useState(null); // 'added' | 'updated'
  const [toDelete, setToDelete] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, notify, closeNotice] = useNotice();
  const pendingDeletes = useRef(new Map()); // id -> timeout, so Undo can cancel
  const [busyId, setBusyId] = useState(null);

  const fetchMenuItems = async () => {
    try {
      const response = await fetch(apiUrl('/api/shop/products'), { headers: authHeaders() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to fetch menu items');
      setMenuItems(data);
      return data;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuItems().then((items) => {
      // Opened from the dashboard "Quick Menu" edit icon
      const editId = location.state?.editId;
      if (editId) {
        const item = items.find((i) => i._id === editId);
        if (item) handleEdit(item);
        navigate(location.pathname, { replace: true, state: null });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    if (fieldErrors[name]) setFieldErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const openForm = () => {
    setShowForm(true);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      description: item.description || '',
      image: item.image || '',
      allergens: item.allergens || '',
      isVeg: item.isVeg,
    });
    openForm();
  };

  const handleAdd = () => {
    setEditingItem(null);
    setFormData(EMPTY);
    openForm();
  };

  const handleCancel = () => {
    setFieldErrors({});
    setEditingItem(null);
    setFormData(EMPTY);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = validateItem(formData);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const response = await fetch(editingItem ? apiUrl(`/api/shop/${editingItem._id}`) : apiUrl('/api/shop/'), {
        method: editingItem ? 'PUT' : 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ ...formData, price: parseFloat(formData.price) }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
          return;
        }
        throw new Error(data.msg || 'Failed to save item');
      }
      setResult(editingItem ? 'updated' : 'added');
      handleCancel();
      fetchMenuItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    setBusyId(item._id);
    try {
      const response = await fetch(apiUrl(`/api/shop/${item._id}/toggle`), { method: 'PATCH', headers: authHeaders() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to toggle availability');
      setMenuItems((prev) => prev.map((i) => (i._id === item._id ? { ...i, isAvailable: data.isAvailable } : i)));
      flash(`${item.name} is now ${data.isAvailable ? 'available' : 'unavailable'}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  /* Delete with Undo (Figma S-04 "Item Deleted (Undo)"): the item leaves the
     list at once, and the API call is sent when the Undo window closes. */
  const commitDelete = useCallback(async (item) => {
    pendingDeletes.current.delete(item._id);
    try {
      const response = await fetch(apiUrl(`/api/shop/${item._id}`), { method: 'DELETE', headers: authHeaders(), keepalive: true });
      if (!response.ok && response.status !== 404) throw new Error();
    } catch {
      setMenuItems((prev) => (prev.some((i) => i._id === item._id) ? prev : [item, ...prev]));
      setError(`Couldn’t delete ${item.name}. It is back on your menu — try again.`);
    }
  }, []);

  useEffect(
    () => () => {
      // Leaving the page finishes any delete still waiting for its Undo window
      pendingDeletes.current.forEach((entry) => {
        clearTimeout(entry.timer);
        commitDelete(entry.item);
      });
    },
    [commitDelete]
  );

  const handleDelete = () => {
    const item = toDelete;
    setToDelete(null);
    setMenuItems((prev) => prev.filter((i) => i._id !== item._id));
    if (editingItem?._id === item._id) handleCancel();
    const timer = setTimeout(() => commitDelete(item), UNDO_MS);
    pendingDeletes.current.set(item._id, { timer, item });
    notify({
      title: 'Item deleted',
      description: `${item.name} was removed from your menu.`,
      duration: UNDO_MS,
      action: {
        label: 'Undo',
        onClick: () => {
          clearTimeout(timer);
          pendingDeletes.current.delete(item._id);
          setMenuItems((prev) => [item, ...prev.filter((i) => i._id !== item._id)].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
          flash(`${item.name} restored`);
        },
      },
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader
        icon={Utensils}
        title="Menu Items"
        subtitle="Manage your restaurant menu"
        actions={
          showForm ? (
            <Button variant="outline" icon={X} onClick={handleCancel}>
              Cancel
            </Button>
          ) : (
            <Button icon={Plus} onClick={handleAdd}>
              Add Menu Item
            </Button>
          )
        }
      />

      <Alert onClose={() => setError('')}>{error}</Alert>

      {showForm && (
        <Card className="p-7 scroll-mt-6 animate-slideDown" ref={formRef}>
          <h2 className="text-lg font-semibold mb-5">{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <Input label="Item Name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Green Tea" required autoFocus maxLength={60} error={fieldErrors.name} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input label="Price (PKR)" name="price" type="number" min="0" step="any" value={formData.price} onChange={handleChange} placeholder="e.g. 500" required error={fieldErrors.price} />
              <Select label="Category" name="category" value={formData.category} onChange={handleChange} required error={fieldErrors.category}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {cap(c)}
                  </option>
                ))}
              </Select>
            </div>
            <Input label="Image URL" name="image" type="url" value={formData.image} onChange={handleChange} placeholder="https://example.com/image.jpg" />
            <TextArea label="Description" name="description" value={formData.description} onChange={handleChange} placeholder="Short description shown to customers" maxLength={300} error={fieldErrors.description} />
            <Input
              label="Allergens"
              name="allergens"
              value={formData.allergens}
              onChange={handleChange}
              placeholder="e.g. Sesame, Gluten"
              maxLength={120}
              helper="Shown to customers on the item details."
              error={fieldErrors.allergens}
            />
            <Checkbox name="isVeg" checked={formData.isVeg} onChange={handleChange} label="Vegetarian" />
            <div className="flex gap-3">
              <Button type="submit" icon={editingItem ? Save : Plus} loading={saving}>
                {editingItem ? 'Update Item' : 'Add Item'}
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="px-5 py-5 border-b border-line">
          <h2 className="text-lg font-semibold">Current Menu ({menuItems.length} items)</h2>
        </div>
        {loading ? (
          <Spinner label="Loading menu…" />
        ) : menuItems.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="Your menu is empty"
            description="Add your first dish so customers can order from their table."
            action={<Button icon={Plus} onClick={handleAdd}>Add Menu Item</Button>}
          />
        ) : (
          <ul>
            {menuItems.map((item) => (
              <li
                key={item._id}
                className={`flex flex-wrap items-center justify-between gap-4 px-5 py-5 border-b border-line last:border-b-0 ${
                  editingItem?._id === item._id ? 'bg-brand-tint/40' : ''
                } ${item.isAvailable ? '' : 'opacity-70'}`}
              >
                <div className="flex gap-4 min-w-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      className="size-16 rounded-lg object-cover bg-subtle shrink-0"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold">{item.name}</p>
                      <Badge tone={item.isVeg ? 'veg' : 'danger'} className="text-[11px]">
                        {item.isVeg ? 'Veg' : 'Non-Veg'}
                      </Badge>
                      <Badge tone={item.isAvailable ? 'success' : 'neutral'} className="text-[11px]">
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                    </div>
                    <p className="text-[13px] text-ink-2 mt-1">Category: {cap(item.category)}</p>
                    {item.description && <p className="text-[13px] text-ink-2 mt-0.5">{item.description}</p>}
                    {item.allergens && <p className="text-xs text-ink-3 mt-0.5">Allergens: {item.allergens}</p>}
                    <p className="text-[15px] font-semibold mt-1.5">{formatPKR(item.price)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="xs" variant="outline" icon={Pencil} onClick={() => handleEdit(item)}>
                    Edit
                  </Button>
                  <Button size="xs" variant="outline" icon={ToggleLeft} loading={busyId === item._id} onClick={() => handleToggle(item)}>
                    Toggle
                  </Button>
                  <Button size="xs" variant="outline-danger" icon={Trash2} onClick={() => setToDelete(item)}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Dialog
        open={Boolean(result)}
        onClose={() => setResult(null)}
        icon={CheckCircle2}
        tone="success"
        title={result === 'updated' ? 'Item updated' : 'Item added'}
        description={
          result === 'updated'
            ? 'Your changes to this menu item have been saved.'
            : 'The new item is now on your menu and visible to customers.'
        }
      />
      <Dialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        icon={Trash2}
        tone="danger"
        title={`Delete ${toDelete?.name}?`}
        description={`It disappears from the customer menu right away. Tip: use Toggle to hide it for today instead.`}
        cancelLabel="Cancel"
        confirmLabel="Delete Item"
        confirmVariant="danger"
        confirmIcon={Trash2}
        onConfirm={handleDelete}
      />
      <Notice notice={notice} onClose={closeNotice} />
      <Toast message={toast} />
    </div>
  );
};

export default ManageMenu;
