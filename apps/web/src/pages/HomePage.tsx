import { useNavigate } from 'react-router-dom';
import { Instagram, BarChart3, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores';
import { useConnectInstagram } from '@/hooks';

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { getAuthUrl } = useConnectInstagram();

  const handleConnect = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      getAuthUrl.mutate();
    }
  };

  const features = [
    {
      icon: BarChart3,
      title: 'Engagement Analytics',
      description:
        'Deep dive into your post performance with comprehensive analytics and engagement metrics.',
    },
    {
      icon: MessageSquare,
      title: 'Comment Analysis',
      description:
        'AI-powered sentiment analysis to understand your audience\'s reactions and emotions.',
    },
    {
      icon: Sparkles,
      title: 'Smart Responses',
      description:
        'Get AI-generated response suggestions that maintain your authentic voice.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-600">
              <Instagram className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-white tracking-tight">
              InstaAnalyze
            </span>
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <Button onClick={() => navigate('/dashboard')} variant="secondary">
                Dashboard
              </Button>
            ) : (
              <Button onClick={handleConnect} variant="default" disabled={getAuthUrl.isPending}>
                {getAuthUrl.isPending ? 'Connecting...' : 'Get Started'}
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-purple-300 mb-8">
            <Sparkles className="h-4 w-4" />
            AI-Powered Instagram Analytics
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-6">
            Understand Your
            <span className="block bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              Audience Better
            </span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Transform your Instagram engagement with AI-powered comment analysis. 
            Discover sentiment patterns, identify priority responses, and maintain 
            authentic connections at scale.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              onClick={handleConnect}
              size="lg"
              className="px-8 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 text-white border-0"
              disabled={getAuthUrl.isPending}
            >
              <Instagram className="mr-2 h-5 w-5" />
              {isAuthenticated ? 'Go to Dashboard' : 'Connect Instagram'}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="px-8 border-white/10 text-white hover:bg-white/5"
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="bg-white/5 border-white/10 backdrop-blur-sm hover:bg-white/10 transition-colors"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader>
                <div className="p-3 w-fit rounded-lg bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20 mb-4">
                  <feature.icon className="h-6 w-6 text-purple-400" />
                </div>
                <CardTitle className="text-white text-lg">{feature.title}</CardTitle>
                <CardDescription className="text-slate-400">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
          {[
            { value: '99%', label: 'Sentiment Accuracy' },
            { value: '<3s', label: 'Analysis Speed' },
            { value: '50K+', label: 'Comments Analyzed' },
            { value: '24/7', label: 'Real-time Updates' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 mt-24">
        <div className="container mx-auto px-6 py-8 text-center text-sm text-slate-500">
          <p>Built with privacy in mind. Your data stays secure.</p>
        </div>
      </footer>
    </div>
  );
}
