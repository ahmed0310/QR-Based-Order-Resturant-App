import { useState } from 'react';
import { CheckCircle2, Plus, UserPlus } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Button, Card, Dialog, Input, PageHeader } from '../../components/ui';
import { authHeaders } from '../../utils/format';

const EMPTY = { name: '', email: '', password: '', confirmPassword: '' };

const CreateMasterAdmin = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const mismatch = formData.confirmPassword && formData.password !== formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(apiUrl('/api/master/create-admin'), {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ name: formData.name, email: formData.email, password: formData.password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to create admin');
      setFormData(EMPTY);
      setCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[560px] mx-auto flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={UserPlus} title="Create Master Admin" subtitle="Add a new master administrator to the system" />

      <Card className="p-7">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Alert onClose={() => setError('')}>{error}</Alert>
          <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
          <Input
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="admin@qrmenu.com"
            helper="This will be used for logging into the system"
            required
            autoComplete="off"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            helper="Must be at least 6 characters long"
            required
            minLength={6}
            autoComplete="new-password"
          />
          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            error={mismatch ? 'Passwords do not match' : undefined}
            required
            autoComplete="new-password"
          />
          <div>
            <Button type="submit" icon={Plus} loading={loading}>
              {loading ? 'Creating…' : 'Create Master Admin'}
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
        title="Admin created"
        description="The new master admin can now log in to the Master Portal."
      />
    </div>
  );
};

export default CreateMasterAdmin;
