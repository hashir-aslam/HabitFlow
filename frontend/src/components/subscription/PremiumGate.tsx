'use client';

import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';

interface PremiumGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  feature?: string;
  showUpgrade?: boolean;
}

export default function PremiumGate({ 
  children, 
  fallback, 
  feature = 'premium feature',
  showUpgrade = true 
}: PremiumGateProps) {
  const { user } = useAuthStore();
  
  if (user?.subscription_tier === 'premium') {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border-2 border-dashed border-blue-200 dark:border-blue-800">
      <div className="text-4xl mb-4">✨</div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
        Premium Feature
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Upgrade to premium to unlock {feature} and many more advanced features
      </p>
      {showUpgrade && (
        <Link
          href="/subscription"
          className="inline-flex items-center bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
        >
          <span className="mr-2">🚀</span>
          Upgrade to Premium
        </Link>
      )}
    </div>
  );
}

// Hook for checking premium status
export function usePremium() {
  const { user } = useAuthStore();
  return {
    isPremium: user?.subscription_tier === 'premium',
    tier: user?.subscription_tier || 'free',
  };
}

// Higher-order component for premium features
export function withPremium<P extends object>(
  Component: React.ComponentType<P>,
  FallbackComponent?: React.ComponentType<P>
) {
  return function PremiumComponent(props: P) {
    const { isPremium } = usePremium();
    
    if (isPremium) {
      return <Component {...props} />;
    }
    
    if (FallbackComponent) {
      return <FallbackComponent {...props} />;
    }
    
    return (
      <PremiumGate>
        <Component {...props} />
      </PremiumGate>
    );
  };
}