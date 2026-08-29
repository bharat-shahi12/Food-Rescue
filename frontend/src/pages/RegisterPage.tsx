import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

const RegisterPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-cream px-4 py-12">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-forest mb-4">Join FoodRescue</h1>
          <p className="text-xl text-gray-600">Choose how you want to make an impact today.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Donor Card */}
          <Card className="hover:shadow-xl transition-shadow border-forest/20 flex flex-col h-full">
            <CardHeader className="text-center bg-forest/5 rounded-t-xl">
              <CardTitle className="text-2xl font-bold text-forest">Food Donor</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col flex-1 p-6 items-center text-center">
              <p className="text-gray-600 mb-6 flex-1">
                For restaurants, hotels, bakeries, and individuals with surplus food to donate.
              </p>
              <Link 
                to="/register/donor" 
                className="w-full bg-forest text-white py-3 rounded-lg font-bold hover:bg-forest-dark transition-colors"
              >
                Register as Donor
              </Link>
            </CardContent>
          </Card>

          {/* NGO / Recipient Card */}
          <Card className="hover:shadow-xl transition-shadow border-blue-200 flex flex-col h-full">
            <CardHeader className="text-center bg-blue-50 rounded-t-xl">
              <CardTitle className="text-2xl font-bold text-blue-700">NGO / Recipient</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col flex-1 p-6 items-center text-center">
              <p className="text-gray-600 mb-6 flex-1">
                For community kitchens, shelters, and NGOs needing food for their communities.
              </p>
              <Link 
                to="/register/ngo" 
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors"
              >
                Register as NGO
              </Link>
            </CardContent>
          </Card>

          {/* Volunteer Card */}
          <Card className="hover:shadow-xl transition-shadow border-warm/20 flex flex-col h-full">
            <CardHeader className="text-center bg-warm/5 rounded-t-xl">
              <CardTitle className="text-2xl font-bold text-warm">Volunteer</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col flex-1 p-6 items-center text-center">
              <p className="text-gray-600 mb-6 flex-1">
                For individuals who want to help rescue and deliver food to those in need.
              </p>
              <Link 
                to="/register/volunteer" 
                className="w-full bg-warm text-white py-3 rounded-lg font-bold hover:bg-warm-dark transition-colors"
              >
                Register as Volunteer
              </Link>
            </CardContent>
          </Card>
        </div>
        
        <div className="mt-12 text-center">
          <span className="text-gray-600">Already have an account? </span>
          <Link to="/login" className="text-forest font-bold hover:underline">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
