'use client';
import AppForm from './AppFrom';
import TextInput from '../inputs/TextInput';
import SubmitButton from '../buttons/SubmitButton';
import SectionHeader from '../SectionHeader';
import { useVerifyEmailMutation } from '@/app/redux/features/auth/auth.api';
import { useRouter } from 'next/navigation';
import { showToast } from '@/app/utils/Toast';

interface Props {
  token: string;
}

export default function TokenForm({ token }: Props) {
  const navigate = useRouter();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();

  const handleSubmit = async (values: any) => {
    const payload = {
      token,
      ...values,
    };

    try {
      const res = await verifyEmail(payload).unwrap();
      if (res.success) {
        showToast({
          message: res.message || 'Email verified successfully!',
          type: 'success',
        });
        navigate.push('/login');
      }
    } catch (error: any) {
      showToast({
        message: error?.data?.message || 'Verification failed',
        type: 'error',
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-lg border border-gray-200 p-6 shadow-lg rounded-lg bg-white">
        <SectionHeader title="Verify Email" subtitle="Enter your verification OTP (demo OTP: 123456)." />
        <AppForm defaultValues={{ code: '123456' }} onSubmit={handleSubmit}>
          <div className="space-y-4">
            <TextInput
              name="code"
              type="text"
              label="OTP Code"
              placeholder="Enter OTP code (123456)"
              required
            />

            <SubmitButton disabled={isLoading} isLoading={isLoading} title="Submit" className="w-full" />
          </div>
        </AppForm>
      </div>
    </div>
  );
}
