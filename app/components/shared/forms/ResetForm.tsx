'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppForm from './AppFrom';
import TextInput from '../inputs/TextInput';
import SubmitButton from '../buttons/SubmitButton';
import SectionHeader from '../SectionHeader';
import { showToast } from '@/app/utils/Toast';

export default function ResetForm({ initialToken = '' }: { initialToken?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { token: string; password: string }) => {
    setLoading(true);
    try {
      const base = process.env.NEXT_PUBLIC_BASE_API_URL || '/api';
      const res = await fetch(`${base}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast({ message: json?.message || 'Password reset failed', type: 'error' });
        return;
      }
      showToast({ message: json.message || 'Password updated!', type: 'success' });
      router.push('/login');
    } catch {
      showToast({ message: 'Unable to reset password', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-lg border border-gray-200 p-6 shadow-lg rounded-lg bg-white">
        <SectionHeader title="Reset Password" subtitle="Choose a new password for your account." />
        <AppForm defaultValues={{ token: initialToken, password: '' }} onSubmit={handleSubmit}>
          <div className="space-y-4">
            <TextInput
              name="token"
              type="text"
              label="Reset Token"
              placeholder="Paste reset token"
              required
            />
            <TextInput
              name="password"
              type="password"
              label="New Password"
              placeholder="Enter new password"
              required
            />
            <SubmitButton title="Reset Password" isLoading={loading} className="w-full" />
          </div>
        </AppForm>
        <p className="text-center text-sm mt-6 text-gray-600">
          <Link href="/login" className="font-semibold text-black hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
