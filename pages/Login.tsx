import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd validate credentials against a backend.
    // Here, we just log the user in.
    console.log('Logging in with:', { email, password });
    login(() => {
      navigate('/');
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">AWS Cost Optimizer</h1>
            <p className="text-gray-600 mt-2">Sign in to access your dashboard</p>
        </div>
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg border border-gray-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700 block mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-primary focus:border-primary focus:outline-none"
              placeholder="user@example.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700 block mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-primary focus:border-primary focus:outline-none"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 bg-primary hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors shadow-sm"
          >
            Login
          </button>
        </form>
         <p className="text-sm text-center text-gray-600">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-primary hover:underline">
                Sign up
            </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;