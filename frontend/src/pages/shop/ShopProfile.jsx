import { useEffect, useState } from 'react';
import { CheckCircle2, Save, Store } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Button, Card, Dialog, Input, Notice, PageHeader, Spinner, TextArea } from '../../components/ui';
import { useNotice } from '../../components/useNotice';
import { authHeaders } from '../../utils/format';

const ShopProfile = () => {
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    phone: '',
    email: '',
    address: '',
    description: '',
    openingTime: '',
    closingTime: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchShopProfile = async () => {
      try {
        const response = await fetch(apiUrl('/api/shop/profile'), { headers: authHeaders() });
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || 'Failed to fetch shop profile');
        setFormData({
          name: data.name || '',
          ownerName: data.ownerName || '',
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          description: data.description || '',
          openingTime: data.openingTime || '',
          closingTime: data.closingTime || '',
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchShopProfile();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const [notice, notify, closeNotice] = useNotice();

  const save = async () => {
    setError('');
    closeNotice();
    setSaving(true);
    const failed = () =>
      notify({
        tone: 'danger',
        sticky: true,
        title: 'Couldn’t save changes',
        description: 'The server didn’t respond. Your changes are kept — try again.',
        action: { label: 'Retry', onClick: save },
      });
    try {
      const response = await fetch(apiUrl('/api/shop/profile'), {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403) return; // handled by the session dialog
      if (response.status >= 500) return failed();
      if (!response.ok) throw new Error(data.msg || 'Failed to update shop profile');
      setSaved(true);
    } catch (err) {
      if (err instanceof TypeError) failed(); // network failure
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    save();
  };

  return (
    <div className="max-w-[740px] mx-auto flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={Store} title="Shop Profile" subtitle="Manage your shop information and settings" />

      <Card className="p-7">
        {loading ? (
          <Spinner label="Loading profile…" />
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Alert onClose={() => setError('')}>{error}</Alert>
            <Input label="Shop Name" name="name" value={formData.name} onChange={handleChange} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input label="Owner Name" name="ownerName" value={formData.ownerName} onChange={handleChange} required />
              <Input label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} required />
            </div>
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              disabled
              helper="Your login email can only be changed by the Master Admin."
            />
            <TextArea label="Address" name="address" value={formData.address} onChange={handleChange} required />
            <TextArea
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell customers about your shop..."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input label="Opening Time" name="openingTime" type="time" value={formData.openingTime} onChange={handleChange} />
              <Input label="Closing Time" name="closingTime" type="time" value={formData.closingTime} onChange={handleChange} />
            </div>
            <div>
              <Button type="submit" icon={Save} loading={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <Notice notice={notice} onClose={closeNotice} />
      <Dialog
        open={saved}
        onClose={() => setSaved(false)}
        icon={CheckCircle2}
        tone="success"
        title="Changes saved"
        description="Your shop profile has been updated successfully."
      />
    </div>
  );
};

export default ShopProfile;
