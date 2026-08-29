import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const CreateDonationPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'COOKED_MEALS',
    quantity: '',
    unit: 'kg',
    servings: '',
    preparationDate: '',
    expiryDate: '',
    pickupStartTime: '',
    pickupEndTime: '',
    pickupAddress: '',
    dietaryInformation: '',
    allergens: '',
    storageInstructions: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let imageUrl = null;
      
      // Upload image first if present
      if (imageFile) {
        const imageForm = new FormData();
        imageForm.append('file', imageFile);
        const uploadRes = await api.post('/files/upload', imageForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadRes.data.url;
      }

      // Format dates properly for Spring Boot (LocalDateTime expects ISO format without Z if not aware)
      // datetime-local input already gives YYYY-MM-DDThh:mm, which Spring Boot LocalDateTime can parse directly.
      const payload = {
        ...formData,
        quantity: parseFloat(formData.quantity),
        servings: formData.servings ? parseInt(formData.servings) : null,
        preparationDate: formData.preparationDate || null,
        expiryDate: formData.expiryDate,
        pickupStartTime: formData.pickupStartTime,
        pickupEndTime: formData.pickupEndTime,
        imageUrl
      };

      await api.post('/donations', payload);
      navigate('/donor/donations');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create donation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Donate Food</h1>
        <p className="text-gray-600">List your surplus food to be rescued.</p>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Info */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold border-b pb-2">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Food Title" name="title" required value={formData.title} onChange={handleChange} placeholder="e.g. 20 Portions of Veg Biryani" />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-forest focus:border-forest" required>
                    <option value="COOKED_MEALS">Cooked Meals</option>
                    <option value="BAKERY">Bakery & Pastries</option>
                    <option value="FRUITS">Fruits</option>
                    <option value="VEGETABLES">Vegetables</option>
                    <option value="GROCERIES">Groceries</option>
                    <option value="DAIRY">Dairy</option>
                    <option value="PACKAGED_FOOD">Packaged Food</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-forest focus:border-forest" rows={3} placeholder="Describe the food being donated..." />
                </div>
              </div>
            </section>

            {/* Quantity & Details */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold border-b pb-2">Quantity & Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Quantity" type="number" step="0.1" name="quantity" required value={formData.quantity} onChange={handleChange} />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                  <select name="unit" value={formData.unit} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-forest focus:border-forest" required>
                    <option value="kg">kg</option>
                    <option value="liters">liters</option>
                    <option value="items">items/pieces</option>
                    <option value="boxes">boxes</option>
                    <option value="portions">portions</option>
                  </select>
                </div>
                
                <Input label="Estimated Servings" type="number" name="servings" value={formData.servings} onChange={handleChange} placeholder="Optional" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label="Dietary Info (Optional)" name="dietaryInformation" value={formData.dietaryInformation} onChange={handleChange} placeholder="e.g. Vegetarian, Halal" />
                <Input label="Allergens (Optional)" name="allergens" value={formData.allergens} onChange={handleChange} placeholder="e.g. Nuts, Dairy" />
                <Input label="Storage Instructions" name="storageInstructions" value={formData.storageInstructions} onChange={handleChange} placeholder="e.g. Keep refrigerated" />
              </div>
            </section>

            {/* Logistics */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold border-b pb-2">Timing & Location</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Preparation Date (Optional)" type="datetime-local" name="preparationDate" value={formData.preparationDate} onChange={handleChange} />
                <Input label="Expiry / Use By Date" type="datetime-local" name="expiryDate" required value={formData.expiryDate} onChange={handleChange} />
                <Input label="Pickup Start Window" type="datetime-local" name="pickupStartTime" required value={formData.pickupStartTime} onChange={handleChange} />
                <Input label="Pickup End Window" type="datetime-local" name="pickupEndTime" required value={formData.pickupEndTime} onChange={handleChange} />
              </div>
              <Input label="Pickup Address" name="pickupAddress" required value={formData.pickupAddress} onChange={handleChange} placeholder="Full address for pickup" />
            </section>
            
            {/* Image */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold border-b pb-2">Food Image</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Photo (Optional but recommended)</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-forest focus:border-forest bg-white" />
              </div>
            </section>

            <div className="pt-4 flex justify-end gap-4">
              <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
              <Button type="submit" isLoading={loading}>Publish Donation</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateDonationPage;
