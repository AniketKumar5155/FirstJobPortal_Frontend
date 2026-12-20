import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../routes/routes.config';
import { Button } from '../../components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-brand-50 text-brand-600 font-black text-3xl flex items-center justify-center mx-auto shadow-sm">
          404
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
          <p className="text-sm text-slate-500 mt-2">
            The page you are looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link to={ROUTES.HOME}>
            <Button variant="primary" leftIcon={<Home className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
          <Link to={ROUTES.SIGNUP}>
            <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Go to Signup
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
