import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import type { UserRole } from '../types/constant.types';
import { Button } from '../components/common/Button';
import { ApiError } from '../services/api.client';
import { authService } from '../services/auth.service';
import { onboardingService } from '../services/onboarding.service';
import { useStore } from '../store/useStore';
import { ONBOARDING_STEP_ROUTES, ROLE_HOME_ROUTES, ROUTES } from './routes.config';
import { getErrorMessage } from '../utils/utils.validation';

export const RequireSession: React.FC = () => {
  const {
    isAuthenticated,
    isSessionLoaded,
    setSession,
    resetOnboarding,
  } = useStore();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (isSessionLoaded) {
      setStatus('ready');
      return;
    }

    let active = true;
    setStatus('loading');
    authService.getSession().then((session) => {
      if (!active) return;
      setSession(session);
      setStatus('ready');
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) {
        resetOnboarding();
        return;
      }
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isSessionLoaded, resetOnboarding, retryCount, setSession]);

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (status === 'loading') {
    return <CenteredMessage>Loading your account…</CenteredMessage>;
  }
  if (status === 'error') {
    return (
      <CenteredMessage>
        <h1 className="text-xl font-bold text-slate-900">We couldn’t verify your account</h1>
        <p className="mt-2 text-sm text-slate-600">{errorMessage}</p>
        <Button className="mt-6" onClick={() => {
          setErrorMessage('');
          setRetryCount((count) => count + 1);
        }}>Try again</Button>
      </CenteredMessage>
    );
  }
  return <Outlet />;
};

const CenteredMessage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex items-center justify-center px-4">
    <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
      {children}
    </div>
  </div>
);

export const RequireRole: React.FC<{ roles: readonly UserRole[] }> = ({ roles }) => {
  const { userRole } = useStore();
  if (!userRole || !roles.includes(userRole)) {
    return <Navigate to={userRole ? ROLE_HOME_ROUTES[userRole] : ROUTES.LOGIN} replace />;
  }
  return <Outlet />;
};

export const RequireSeeker: React.FC = () => {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isOnboardingLoaded,
    hydrateOnboarding,
    resetOnboarding,
  } = useStore();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (isOnboardingLoaded) {
      setStatus('ready');
      return;
    }

    let active = true;
    setStatus('loading');
    onboardingService.getStatus().then((onboardingStatus) => {
      if (!active) return;
      hydrateOnboarding(onboardingStatus);
      setStatus('ready');
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) {
        resetOnboarding();
        return;
      }
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    });
    return () => {
      active = false;
    };
  }, [hydrateOnboarding, isAuthenticated, isOnboardingLoaded, resetOnboarding, retryCount]);

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (status === 'loading') return <CenteredMessage>Loading your seeker profile…</CenteredMessage>;
  if (status === 'error') {
    return (
      <CenteredMessage>
        <h1 className="text-xl font-bold text-slate-900">We couldn’t load your profile</h1>
        <p className="mt-2 text-sm text-slate-600">{errorMessage}</p>
        <Button className="mt-6" onClick={() => {
          setErrorMessage('');
          setRetryCount((count) => count + 1);
        }}>Try again</Button>
        <button className="mt-4 block w-full text-sm font-semibold text-slate-500 hover:text-slate-800"
          onClick={() => {
            resetOnboarding();
            navigate(ROUTES.LOGIN, { replace: true });
          }}>Sign in again</button>
      </CenteredMessage>
    );
  }
  return <Outlet />;
};

export const RequireComplete: React.FC = () => {
  const { isComplete, nextStep } = useStore();
  if (!isComplete) return <Navigate to={ONBOARDING_STEP_ROUTES[nextStep]} replace />;
  return <Outlet />;
};

export const OnboardingRedirect: React.FC = () => {
  const { isComplete, nextStep } = useStore();
  return <Navigate to={isComplete ? ROLE_HOME_ROUTES.seeker : ONBOARDING_STEP_ROUTES[nextStep]} replace />;
};
