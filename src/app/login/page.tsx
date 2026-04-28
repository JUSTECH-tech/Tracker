'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '@/components/auth/LoginForm';
import { getSession } from '@/lib/storage';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (getSession()) router.replace('/dashboard');
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-950">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-400">Habit Tracker</h1>
          <p className="text-gray-400 mt-2">Welcome back</p>
        </div>
        <LoginForm />
        <p className="text-center text-gray-400 mt-6 text-sm">
          Don&apos;t have an account?{' '}
          <a href="/signup" className="text-purple-400 hover:text-purple-300 font-medium">
            Sign up
          </a>
        </p>
      </div>
    </main>
  );
}
