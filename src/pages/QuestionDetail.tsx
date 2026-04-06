import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, ArrowRight, Loader2, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import { Question, Answer, Comment } from '@/types/database';
import { toast } from 'sonner';

const QuestionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [commentTexts, setCommentTexts] = useState<Record<string, string>>({});
  const [showCommentFor, setShowCommentFor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);

  useEffect(() => {
    fetchQuestionAndAnswers();
  }, [id]);

  const fetchQuestionAndAnswers = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      // Fetch question
      const { data: qData, error: qError } = await supabase
        .from('questions')
        .select(`
          *,
          author:profiles(*),
          category:categories(*)
        `)
        .eq('id', id)
        .single();
        
      if (qError) throw qError;
      setQuestion(qData);

      // Fetch answers
      const { data: aData, error: aError } = await supabase
        .from('answers')
        .select(`
          *,
          author:profiles(*),
          comments(*, author:profiles(*))
        `)
        .eq('question_id', id)
        .order('votes', { ascending: false });

      if (aError) throw aError;
      setAnswers(aData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('هەڵەیەک ڕوویدا لە هێنانی زانیارییەکان');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!isAuthenticated) {
      toast.error('پێویستە بچیتە ژوورەوە بۆ وەڵامدانەوە');
      return;
    }
    
    if (!newAnswer.trim() || !user || !question) return;

    setIsSubmittingAnswer(true);
    try {
      const { data, error } = await supabase
        .from('answers')
        .insert([
          {
            body: newAnswer,
            question_id: question.id,
            author_id: user.id
          }
        ])
        .select(`*, author:profiles(*)`)
        .single();
        
      if (error) throw error;
      
      setAnswers(prev => [...prev, { ...data, comments: [] }]);
      setNewAnswer('');
      toast.success('وەڵامەکەت بڵاوکرایەوە');
      
      // Update answers count silently
      await supabase.rpc('increment_answers_count', { q_id: question.id });
      
    } catch (error) {
      console.error('Error adding answer:', error);
      toast.error('هەڵەیەک ڕوویدا لە بڵاوکردنەوەی وەڵامەکە');
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  const handleVote = async (answerId: string, type: 'up' | 'down') => {
    if (!isAuthenticated || !user) {
      toast.error('پێویستە بچیتە ژوورەوە بۆ دەنگدان');
      return;
    }

    try {
      // Optimistic update
      setAnswers(prev => prev.map(a => 
        a.id === answerId ? { ...a, votes: a.votes + (type === 'up' ? 1 : -1) } : a
      ));

      const { error } = await supabase
        .from('votes')
        .upsert({ 
          user_id: user.id,
          answer_id: answerId,
          vote_type: type
        }, { onConflict: 'user_id,answer_id' });

      if (error) throw error;
      
      // Refresh to get actual vote count
      fetchQuestionAndAnswers();
    } catch (error: any) {
      console.error('Error voting:', error);
      // Revert optimistic update
      fetchQuestionAndAnswers();
      if (error.code === '23505') { // Unique violation
        toast.error('پێشتر دەنگت داوە');
      } else {
        toast.error('هەڵەیەک ڕوویدا لە دەنگدان');
      }
    }
  };

  const handleAddComment = async (answerId: string) => {
    if (!isAuthenticated) {
      toast.error('پێویستە بچیتە ژوورەوە بۆ لێدوان نووسین');
      return;
    }

    const text = commentTexts[answerId];
    if (!text?.trim() || !user) return;

    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([
          {
            body: text,
            answer_id: answerId,
            author_id: user.id
          }
        ])
        .select(`*, author:profiles(*)`)
        .single();
        
      if (error) throw error;

      setAnswers(prev => prev.map(a => 
        a.id === answerId 
          ? { ...a, comments: [...(a.comments || []), data] } 
          : a
      ));
      
      setCommentTexts(prev => ({ ...prev, [answerId]: '' }));
      setShowCommentFor(null);
      toast.success('لێدوانەکەت بڵاوکرایەوە');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('هەڵەیەک ڕوویدا لە بڵاوکردنەوەی لێدوانەکە');
    }
  };

  // --- ADMIN & AUTHOR ACTIONS --- 
  const canEditOrDelete = (authorId: string) => isAdmin || user?.id === authorId;

  const handleDeleteQuestion = async () => {
    if (!window.confirm('دڵنیایت لە سڕینەوەی ئەم پرسیارە؟')) return;
    try {
      await supabase.from('questions').delete().eq('id', question!.id);
      toast.success('پرسیارەکە سڕایەوە');
      navigate('/');
    } catch {
      toast.error('هەڵەیەک ڕوویدا');
    }
  };

  const handleEditQuestion = async () => {
    const newTitle = window.prompt('ناونیشانی پرسیار:', question!.title);
    if (!newTitle) return;
    const newBody = window.prompt('وردەکاری پرسیار:', question!.body);
    if (!newBody) return;
    
    try {
      await supabase.from('questions').update({ title: newTitle, body: newBody }).eq('id', question!.id);
      setQuestion(prev => ({ ...prev!, title: newTitle, body: newBody }));
      toast.success('پرسیارەکە نوێکرایەوە');
    } catch {
      toast.error('هەڵەیەک ڕوویدا');
    }
  };

  const handleDeleteAnswer = async (answerId: string) => {
    if (!window.confirm('دڵنیایت لە سڕینەوەی ئەم وەڵامە؟')) return;
    try {
      await supabase.from('answers').delete().eq('id', answerId);
      setAnswers(prev => prev.filter(a => a.id !== answerId));
      toast.success('وەڵامەکە سڕایەوە');
    } catch {
      toast.error('هەڵەیەک ڕوویدا');
    }
  };

  const handleEditAnswer = async (answerId: string, oldBody: string) => {
    const newBody = window.prompt('دەستکاری وەڵامەکە بکە:', oldBody);
    if (!newBody) return;
    try {
      await supabase.from('answers').update({ body: newBody }).eq('id', answerId);
      setAnswers(prev => prev.map(a => a.id === answerId ? { ...a, body: newBody } : a));
      toast.success('وەڵامەکە نوێکرایەوە');
    } catch {
      toast.error('هەڵەیەک ڕوویدا');
    }
  };

  const handleDeleteComment = async (commentId: string, answerId: string) => {
    if (!window.confirm('دڵنیایت لە سڕینەوەی ئەم لێدوانە؟')) return;
    try {
      await supabase.from('comments').delete().eq('id', commentId);
      setAnswers(prev => prev.map(a => 
        a.id === answerId 
          ? { ...a, comments: a.comments.filter(c => c.id !== commentId) } 
          : a
      ));
      toast.success('لێدوانەکە سڕایەوە');
    } catch {
      toast.error('هەڵەیەک ڕوویدا');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center h-[calc(100vh-64px)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground text-lg">ئەم پرسیارە نەدۆزرایەوە</p>
          <Link to="/"><Button variant="outline" className="mt-4">گەڕانەوە بۆ سەرەتا</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="flex justify-between items-center mb-4">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowRight className="h-4 w-4" /> گەڕانەوە
          </Link>
          
          {canEditOrDelete(question.author_id) && (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleEditQuestion}>
                <Edit className="h-4 w-4 ml-1" /> دەستکاری
              </Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleDeleteQuestion}>
                <Trash2 className="h-4 w-4 ml-1" /> سڕینەوە
              </Button>
            </div>
          )}
        </div>

        {/* Question */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <Badge variant="secondary" className="mb-3">{question.category?.icon} {question.category?.name}</Badge>
            <h1 className="text-xl font-bold mb-3">{question.title}</h1>
            <p className="text-foreground leading-relaxed mb-4 whitespace-pre-wrap">{question.body}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-[10px]">{question.author?.display_name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <span>{question.author?.display_name}</span>
              <span>•</span>
              <span dir="ltr">{new Date(question.created_at).toLocaleDateString('ckb')}</span>
            </div>
          </CardContent>
        </Card>

        {/* Answers */}
        <h2 className="text-lg font-semibold mb-4">{answers.length} وەڵام</h2>
        <div className="space-y-4 mb-8">
          {answers.map(answer => (
            <Card key={answer.id}>
              <CardContent className="p-5">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleVote(answer.id, 'up')}>
                      <ThumbsUp className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-semibold">{answer.votes}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleVote(answer.id, 'down')}>
                      <ThumbsDown className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">{answer.body}</p>
                      
                      {canEditOrDelete(answer.author_id) && (
                        <div className="flex bg-muted rounded-md shrink-0 mr-2">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => handleEditAnswer(answer.id, answer.body)}>
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteAnswer(answer.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="text-[10px]">{answer.author?.display_name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{answer.author?.display_name}</span>
                      <span className="opacity-50 mx-1">•</span>
                      <span dir="ltr" className="text-xs">{new Date(answer.created_at).toLocaleDateString('ckb')}</span>
                    </div>

                    {/* Comments */}
                    {answer.comments && answer.comments.length > 0 && (
                      <div className="border-t pt-3 mt-3 space-y-2">
                        {answer.comments.map(c => (
                          <div key={c.id} className="bg-muted rounded-lg p-3 text-sm flex justify-between items-start">
                            <div>
                              <p className="whitespace-pre-wrap">{c.body}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="text-muted-foreground text-xs">{c.author?.display_name}</span>
                              </div>
                            </div>
                            {canEditOrDelete(c.author_id) && (
                              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive -my-1 -mr-1" onClick={() => handleDeleteComment(c.id, answer.id)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowCommentFor(showCommentFor === answer.id ? null : answer.id)}>
                      <MessageSquare className="h-3.5 w-3.5 ml-1" /> لێدوان
                    </Button>

                    {showCommentFor === answer.id && (
                      <div className="flex gap-2 mt-2">
                        <Textarea
                          placeholder="لێدوانت بنووسە..."
                          className="min-h-[60px]"
                          value={commentTexts[answer.id] || ''}
                          onChange={e => setCommentTexts(prev => ({ ...prev, [answer.id]: e.target.value }))}
                        />
                        <Button size="sm" onClick={() => handleAddComment(answer.id)}>ناردن</Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {answers.length === 0 && (
            <p className="text-center text-muted-foreground py-8 border rounded-lg bg-card border-dashed">
              هێشتا هیچ وەڵامێک نییە، یەکەم کەس بە وەڵام بدەرەوە!
            </p>
          )}
        </div>

        {/* New Answer */}
        <Card>
          <CardContent className="p-5">
            <h3 className="font-semibold mb-3">وەڵامت بنووسە</h3>
            {!isAuthenticated ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-4">بۆ وەڵامدانەوە پێویستە بچیتە ژوورەوە</p>
                <Link to="/login"><Button>چوونەژوورەوە</Button></Link>
              </div>
            ) : (
              <>
                <Textarea
                  placeholder="وەڵامەکەت لێرە بنووسە..."
                  className="min-h-[120px] mb-3"
                  value={newAnswer}
                  onChange={e => setNewAnswer(e.target.value)}
                />
                <Button onClick={handleSubmitAnswer} disabled={isSubmittingAnswer}>
                  {isSubmittingAnswer ? 'چاوەڕوان بە...' : 'ناردنی وەڵام'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default QuestionDetail;
