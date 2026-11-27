import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Plus, PlusCircle } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Button, Card, Dialog, Input, PageHeader, TextArea } from '../../components/ui';
import { authHeaders } from '../../utils/format';

const EMPTY = { shopName: '', ownerName: '', phone: '', email: '', password: '', address: '' };

const CreateShop = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(apiUrl('/api/master/create-shop'), {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to create shop');
      setFormData(EMPTY);
      setCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[640px] mx-auto flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={PlusCircle} title="Create New Shop" subtitle="Add a new restaurant or shop to the system" />

      <Card className="p-7">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Alert onClose={() => setError('')}>{error}</Alert>
          <Input label="Shop Name" name="shopName" value={formData.shopName} onChange={handleChange} placeholder="e.g., Pizza Paradise" required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input label="Owner Name" name="ownerName" value={formData.ownerName} onChange={handleChange} placeholder="John Doe" required />
            <Input label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+1 234 567 8900" required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="admin@qrmenu.com" required autoComplete="off" />
            <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" required autoComplete="new-password" minLength={6} />
          </div>
          <TextArea label="Address" name="address" value={formData.address} onChange={handleChange} placeholder="123 Main Street, City, State, ZIP" />
          <div>
            <Button type="submit" icon={Plus} loading={loading}>
              {loading ? 'Creating…' : 'Create Shop'}
            </Button>
          </div>
          <p className="text-xs text-ink-3">* Required fields</p>
        </form>
      </Card>

      <Dialog
        open={created}
        onClose={() => setCreated(false)}
        icon={CheckCircle2}
        tone="success"
        title="Shop created"
        description="The new shop has been added and its admin can now log in."
        cancelLabel="Create Another"
        confirmLabel="Done"
        onConfirm={() => navigate('/master/shops')}
      />
    </div>
  );
};

export default CreateShop;
