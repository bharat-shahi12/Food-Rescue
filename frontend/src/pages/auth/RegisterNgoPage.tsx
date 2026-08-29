import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const RegisterNgoPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'RECIPIENT'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await authService.register(formData);
      setSuccess('NGO Registration successful! You can now login.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      const errorData = err.response?.data;
      if (errorData?.errors) {
        const errs = errorData.errors;
        const msg = Object.keys(errs).map(k => errs[k]).join(', ');
        setError(msg);
      } else {
        const msg = typeof errorData === 'string' 
          ? errorData 
          : errorData?.message || 'Registration failed. Please try another email.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-cream px-4 py-12">
      <Card className="w-full max-w-md border-blue-200">
        <CardHeader className="text-center pb-2 bg-blue-50 rounded-t-xl">
          <CardTitle className="text-2xl font-bold text-blue-700">NGO / Recipient Registration</CardTitle>
          <p className="text-gray-500 mt-2">Join us to receive food for your community</p>
        </CardHeader>
        <CardContent className="pt-6">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm">{error}</div>}
          {success && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-6 text-sm font-medium">{success}</div>}
          
          <form onSubmit={handleRegister} className="space-y-4">
            <Input label="NGO / Charity Name" name="name" value={formData.name} onChange={handleChange} required />
            <Input label="Official Email" type="email" name="email" value={formData.email} onChange={handleChange} required />
            <Input label="Contact Number" name="phone" value={formData.phone} onChange={handleChange} required />
            <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} />
            
            <Button type="submit" fullWidth isLoading={loading} className="mt-6 bg-blue-600 hover:bg-blue-700">
              Register as NGO
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account? <Link to="/login" className="font-medium text-blue-600 hover:underline">Sign in</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterNgoPage;
