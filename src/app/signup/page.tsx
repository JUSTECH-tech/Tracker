'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SignupForm from '@/components/auth/SignupForm';
import { getSession } from '@/lib/storage';

export default function SignupPage() {
  const router = useRouter();

  useEffect(() => {
    if (getSession()) router.replace('/dashboard');
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-950">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-400">Habit Tracker</h1>
          <p className="text-gray-400 mt-2">Create your account</p>
        </div>
        <SignupForm />
        <p className="text-center text-gray-400 mt-6 text-sm">
          Already have an account?{' '}
          <a href="/login" className="text-purple-400 hover:text-purple-300 font-medium">
            Log in
          </a>
        </p>
      </div>
    </main>
  );
}
