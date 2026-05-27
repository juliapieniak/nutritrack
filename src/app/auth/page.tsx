'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      console.error(error);
    } else {
      alert('Check your email!');
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }
    window.location.href = '/';
  };
  return (
    <div className="min-h-screen bg-[#f7f7f7] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
        <div className="mb-8">
          <p className="text-sm text-gray-400">Welcome back to</p>
          <h1 className="text-4xl font-bold text-green-600 mt-1">NutriTrack</h1>
        </div>
        <div className="space-y-5">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-600 mb-2 block">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 rounded-2xl border border-gray-200 bg-gray-50 px-4 outline-none transition focus:border-black focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-600 mb-2 block">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 rounded-2xl border border-gray-200 bg-gray-50 px-4 outline-none transition focus:border-black focus:bg-white"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleLogin}
              disabled={loading}
              className="flex-1 h-14 rounded-2xl bg-black text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Login'}
            </button>
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="flex-1 h-14 rounded-2xl border border-gray-200 bg-white font-semibold hover:bg-gray-50 transition disabled:opacity-50"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
