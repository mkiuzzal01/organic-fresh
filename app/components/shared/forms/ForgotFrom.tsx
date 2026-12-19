'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppForm from './AppFrom';
import TextInput from '../inputs/TextInput';
import SubmitButton from '../buttons/SubmitButton';
import SectionHeader from '../SectionHeader';
import { showToast } from '@/app/utils/Toast';

export default function ForgotForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { email: string }) => {
    setLoading(true);
    try {
      const base = process.env.NEXT_PUBLIC_BASE_API_URL || '/api';
      const res = await fetch(`${base}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast({ message: json?.message || 'Request failed', type: 'error' });
        return;
      }
      showToast({ message: 'Reset token ready. Redirecting to reset page.', type: 'success' });
      router.push(`/reset?t=${encodeURIComponent(json.data.resetToken)}`);
    } catch {
      showToast({ message: 'Unable to send reset request', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-lg border border-gray-200 p-6 shadow-lg rounded-lg bg-white">
        <SectionHeader title="Forgot Password" subtitle="Enter your email address to reset your password." />

        <AppForm defaultValues={{ email: '' }} onSubmit={handleSubmit}>
          <div className="space-y-5">
            <TextInput
              name="email"
              type="email"
              label="Email Address"
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

            <SubmitButton title="Send Reset Link" isLoading={loading} className="w-full" />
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
