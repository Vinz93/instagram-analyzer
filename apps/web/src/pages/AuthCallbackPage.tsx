import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useConnectInstagram } from '@/hooks';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { exchangeCode } = useConnectInstagram();

  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  useEffect(() => {
    if (error) {
      // Handle OAuth error
      console.error('OAuth error:', error, errorDescription);
      return;
    }

    if (code) {
      exchangeCode.mutate(code, {
        onSuccess: () => {
          navigate('/dashboard');
        },
        onError: (err) => {
          console.error('Token exchange failed:', err);
        },
      });
    }
  }, [code, error]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
            <XCircle className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Authentication Failed
          </h1>
          <p className="text-slate-400 mb-6 max-w-md">
            {errorDescription || 'Something went wrong during authentication.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (exchangeCode.isSuccess) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Connected Successfully!
          </h1>
          <p className="text-slate-400">
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (exchangeCode.isError) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
            <XCircle className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Connection Failed
          </h1>
          <p className="text-slate-400 mb-6">
            {exchangeCode.error?.message || 'Unable to connect your Instagram account.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-500/20 mb-4">
          <Loader2 className="h-8 w-8 text-purple-400 animate-spin" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">
          Connecting Your Account
        </h1>
        <p className="text-slate-400">
          Please wait while we complete the authentication...
        </p>
      </div>
    </div>
  );
}
