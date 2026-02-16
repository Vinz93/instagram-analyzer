import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  LogOut,
  Settings,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores';
import { useAccounts, usePosts } from '@/hooks';

export function DashboardPage() {
  const navigate = useNavigate();
  const { accounts, selectedAccountId, selectAccount, logout } = useAuthStore();
  const { isLoading: accountsLoading } = useAccounts();
  const { data: postsData, isLoading: postsLoading, fetchNextPage, hasNextPage } = usePosts(
    selectedAccountId || ''
  );

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const posts = postsData?.pages.flatMap((page) => page.posts) || [];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handlePostClick = (postId: string) => {
    navigate(`/posts/${postId}`);
  };

  // Mock stats for now
  const stats = {
    totalComments: 1247,
    positiveRate: 68,
    needsResponse: 23,
    weeklyChange: 12,
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center gap-2 px-6 py-5 border-b border-white/5">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-600">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-white">InstaAnalyze</span>
          </div>

          {/* Account Selector */}
          <div className="p-4 border-b border-white/5">
            {accountsLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="space-y-2">
                {accounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => selectAccount(account.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      selectedAccountId === account.id
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={account.profilePictureUrl} alt={account.username} />
                      <AvatarFallback>{account.username[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="text-left overflow-hidden">
                      <div className="text-sm font-medium truncate">@{account.username}</div>
                      <div className="text-xs text-slate-500">
                        {account.followersCount?.toLocaleString()} followers
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            <NavItem icon={BarChart3} label="Dashboard" active />
            <NavItem icon={MessageSquare} label="Comments" onClick={() => {}} />
            <NavItem icon={Settings} label="Templates" onClick={() => navigate('/templates')} />
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-white/5">
            <Button
              variant="ghost"
              className="w-full justify-start text-slate-400 hover:text-white hover:bg-white/5"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-slate-400">
              {selectedAccount
                ? `Analyzing @${selectedAccount.username}`
                : 'Select an account to get started'}
            </p>
          </div>
          <Button variant="outline" size="sm" className="border-white/10 text-slate-300">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Comments"
            value={stats.totalComments.toLocaleString()}
            change={`+${stats.weeklyChange}%`}
            trend="up"
            icon={MessageSquare}
          />
          <StatCard
            title="Positive Rate"
            value={`${stats.positiveRate}%`}
            change="+5%"
            trend="up"
            icon={TrendingUp}
          />
          <StatCard
            title="Needs Response"
            value={stats.needsResponse.toString()}
            change="-8"
            trend="down"
            icon={AlertCircle}
          />
          <StatCard
            title="Avg. Confidence"
            value="92%"
            change="+2%"
            trend="up"
            icon={BarChart3}
          />
        </div>

        {/* Recent Posts */}
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Recent Posts</CardTitle>
            <CardDescription className="text-slate-400">
              Click on a post to analyze its comments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {postsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No posts found. Connect an account to get started.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {posts.slice(0, 5).map((post) => (
                  <button
                    key={post.id}
                    onClick={() => handlePostClick(post.id)}
                    className="w-full flex items-center gap-4 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left group"
                  >
                    {post.thumbnailUrl || post.mediaUrl ? (
                      <img
                        src={post.thumbnailUrl || post.mediaUrl}
                        alt=""
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-slate-800 flex items-center justify-center">
                        <MessageSquare className="h-6 w-6 text-slate-600" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">
                        {post.caption || 'No caption'}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span>{post.likeCount} likes</span>
                        <span>{post.commentsCount} comments</span>
                        <span>
                          {new Date(post.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {post.commentsCount > 0 && (
                        <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                          {post.commentsCount} to analyze
                        </Badge>
                      )}
                      <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {hasNextPage && (
              <Button
                variant="ghost"
                className="w-full mt-4 text-slate-400 hover:text-white"
                onClick={() => fetchNextPage()}
              >
                Load More Posts
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-purple-500/20 text-purple-300'
          : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  );
}

function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
}: {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="bg-white/5 border-white/10">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-lg bg-purple-500/20">
            <Icon className="h-4 w-4 text-purple-400" />
          </div>
          <span
            className={`text-xs font-medium ${
              trend === 'up' ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {change}
          </span>
        </div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-sm text-slate-400">{title}</div>
      </CardContent>
    </Card>
  );
}
