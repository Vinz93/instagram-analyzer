import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MessageSquare,
  Heart,
  Clock,
  Sparkles,
  Filter,
  AlertCircle,
  Send,
  RotateCcw,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { usePost, useComments, useAnalyzePost, useSuggestResponse, useReplyToComment } from '@/hooks';
import { useAnalysisStore } from '@/stores';
import type { Sentiment } from '@instagram-analyze/shared';

type SentimentFilter = 'all' | Sentiment;

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<SentimentFilter>('all');
  const [selectedComment, setSelectedComment] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data: post, isLoading: postLoading } = usePost(postId || '');
  const { data: commentsData, isLoading: commentsLoading } = useComments(postId || '');
  const { mutate: analyzePost, isPending: isAnalyzing } = useAnalyzePost();
  const { mutate: suggestResponse, isPending: isSuggesting, data: suggestions } = useSuggestResponse();
  const { mutate: replyToComment, isPending: isReplying } = useReplyToComment();
  
  const { getAnalysisResult, getCorrectedSentiment } = useAnalysisStore();

  const allComments = commentsData?.pages.flatMap((page) => page.comments) || [];
  const cachedAnalysis = postId ? getAnalysisResult(postId) : null;

  // Merge comments with analysis data
  const analyzedComments = useMemo(() => {
    if (!cachedAnalysis) return allComments;

    return allComments.map((comment) => {
      const analysis = cachedAnalysis.result.comments.find((a) => a.id === comment.id);
      const corrected = getCorrectedSentiment(comment.id);
      return {
        ...comment,
        sentiment: corrected || analysis?.sentiment,
        confidence: analysis?.confidence,
        topics: analysis?.topics || [],
        flags: analysis?.flags || [],
        requiresResponse: analysis?.requiresResponse || false,
      };
    });
  }, [allComments, cachedAnalysis, getCorrectedSentiment]);

  // Filter comments
  const filteredComments = useMemo(() => {
    if (filter === 'all') return analyzedComments;
    return analyzedComments.filter((c) => c.sentiment === filter);
  }, [analyzedComments, filter]);

  // Stats
  const stats = useMemo(() => {
    const analyzed = analyzedComments.filter((c) => c.sentiment);
    return {
      total: analyzedComments.length,
      analyzed: analyzed.length,
      positive: analyzed.filter((c) => c.sentiment === 'POSITIVE').length,
      neutral: analyzed.filter((c) => c.sentiment === 'NEUTRAL').length,
      negative: analyzed.filter((c) => c.sentiment === 'NEGATIVE').length,
      needsResponse: analyzed.filter((c) => c.requiresResponse).length,
    };
  }, [analyzedComments]);

  const handleAnalyze = () => {
    if (!postId || allComments.length === 0) return;
    analyzePost({
      postId,
      comments: allComments,
      postCaption: post?.caption,
    });
  };

  const handleSuggestResponse = (comment: typeof analyzedComments[0]) => {
    setSelectedComment(comment.id);
    suggestResponse({
      commentId: comment.id,
      commentText: comment.text,
      commentUsername: comment.username,
      postCaption: post?.caption,
    });
  };

  const handleReply = (commentId: string) => {
    if (!replyText.trim()) return;
    replyToComment(
      { commentId, message: replyText },
      {
        onSuccess: () => {
          setReplyText('');
          setSelectedComment(null);
        },
      }
    );
  };

  const getSentimentBadge = (sentiment?: Sentiment) => {
    switch (sentiment) {
      case 'POSITIVE':
        return <Badge variant="positive">Positive</Badge>;
      case 'NEUTRAL':
        return <Badge variant="neutral">Neutral</Badge>;
      case 'NEGATIVE':
        return <Badge variant="negative">Negative</Badge>;
      default:
        return <Badge variant="outline">Not analyzed</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">Post Analysis</h1>
            <p className="text-slate-400">
              Analyze and respond to comments
            </p>
          </div>
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || allComments.length === 0}
            className="bg-gradient-to-r from-purple-600 to-fuchsia-600"
          >
            {isAnalyzing ? (
              <>
                <RotateCcw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                {cachedAnalysis ? 'Re-analyze' : 'Analyze Comments'}
              </>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left Column - Post Info & Stats */}
          <div className="space-y-6">
            {/* Post Card */}
            <Card className="bg-white/5 border-white/10 overflow-hidden">
              {postLoading ? (
                <Skeleton className="w-full aspect-square" />
              ) : post?.mediaUrl || post?.thumbnailUrl ? (
                <img
                  src={post.thumbnailUrl || post.mediaUrl}
                  alt=""
                  className="w-full aspect-square object-cover"
                />
              ) : (
                <div className="w-full aspect-square bg-slate-800 flex items-center justify-center">
                  <MessageSquare className="h-12 w-12 text-slate-600" />
                </div>
              )}
              <CardContent className="p-4 space-y-3">
                <p className="text-sm text-slate-300 line-clamp-3">
                  {post?.caption || 'No caption'}
                </p>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Heart className="h-4 w-4" /> {post?.likeCount || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" /> {post?.commentsCount || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {post?.timestamp && new Date(post.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Analysis Stats */}
            {cachedAnalysis && (
              <Card className="bg-white/5 border-white/10">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Sentiment Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-400">Positive</span>
                      <span className="text-slate-400">{stats.positive}</span>
                    </div>
                    <Progress
                      value={(stats.positive / stats.analyzed) * 100}
                      className="h-2 bg-slate-800"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-yellow-400">Neutral</span>
                      <span className="text-slate-400">{stats.neutral}</span>
                    </div>
                    <Progress
                      value={(stats.neutral / stats.analyzed) * 100}
                      className="h-2 bg-slate-800"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-red-400">Negative</span>
                      <span className="text-slate-400">{stats.negative}</span>
                    </div>
                    <Progress
                      value={(stats.negative / stats.analyzed) * 100}
                      className="h-2 bg-slate-800"
                    />
                  </div>

                  {stats.needsResponse > 0 && (
                    <div className="pt-4 border-t border-white/10">
                      <div className="flex items-center gap-2 text-orange-400">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          {stats.needsResponse} comments need response
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Comments */}
          <div className="col-span-2">
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white">
                    Comments ({filteredComments.length})
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    {cachedAnalysis
                      ? `${stats.analyzed} analyzed`
                      : 'Click analyze to get sentiment insights'}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  {(['all', 'POSITIVE', 'NEUTRAL', 'NEGATIVE'] as const).map((f) => (
                    <Button
                      key={f}
                      variant={filter === f ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilter(f)}
                      className={filter === f ? 'bg-purple-600' : 'text-slate-400'}
                    >
                      {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                {commentsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : filteredComments.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No comments to display</p>
                  </div>
                ) : (
                  filteredComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-4 rounded-lg bg-white/5 border border-white/5 hover:border-purple-500/30 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {comment.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white text-sm">
                              @{comment.username}
                            </span>
                            {getSentimentBadge(comment.sentiment as Sentiment)}
                            {comment.requiresResponse && (
                              <Badge variant="outline" className="text-orange-400 border-orange-400/50">
                                Needs Reply
                              </Badge>
                            )}
                          </div>
                          <p className="text-slate-300 text-sm mb-2">{comment.text}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span>{comment.likeCount} likes</span>
                            <span>
                              {new Date(comment.timestamp).toLocaleDateString()}
                            </span>
                            {comment.confidence && (
                              <span>
                                {Math.round(comment.confidence * 100)}% confidence
                              </span>
                            )}
                          </div>

                          {/* Reply Section */}
                          {selectedComment === comment.id ? (
                            <div className="mt-3 space-y-2">
                              {suggestions?.suggestions && (
                                <div className="space-y-2">
                                  <p className="text-xs text-slate-400">Suggested responses:</p>
                                  {suggestions.suggestions.map((s, i) => (
                                    <button
                                      key={i}
                                      onClick={() => setReplyText(s.text)}
                                      className="w-full text-left p-2 rounded bg-purple-500/10 hover:bg-purple-500/20 text-sm text-slate-300 transition-colors"
                                    >
                                      {s.text}
                                      <Badge variant="outline" className="ml-2 text-xs">
                                        {s.tone}
                                      </Badge>
                                    </button>
                                  ))}
                                </div>
                              )}
                              <Textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write your reply..."
                                className="bg-slate-900 border-white/10 text-white"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleReply(comment.id)}
                                  disabled={isReplying || !replyText.trim()}
                                  className="bg-purple-600"
                                >
                                  <Send className="h-3 w-3 mr-1" />
                                  {isReplying ? 'Sending...' : 'Send Reply'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedComment(null);
                                    setReplyText('');
                                  }}
                                  className="text-slate-400"
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-2 flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleSuggestResponse(comment)}
                                disabled={isSuggesting}
                                className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                              >
                                <Sparkles className="h-3 w-3 mr-1" />
                                {isSuggesting && selectedComment === comment.id
                                  ? 'Generating...'
                                  : 'Suggest Reply'}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedComment(comment.id)}
                                className="text-slate-400 hover:text-white"
                              >
                                <MessageSquare className="h-3 w-3 mr-1" />
                                Reply
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
