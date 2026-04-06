import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import { Link } from 'react-router-dom';
import { MessageSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
  const { user, sessionChecked } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [userQuestions, setUserQuestions] = useState<any[]>([]);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || '');
      setBio(user.bio || '');
      fetchUserData();
    } else if (sessionChecked) {
      setIsLoading(false);
    }
  }, [user, sessionChecked]);

  const fetchUserData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const [questionsReq, answersReq] = await Promise.all([
        supabase.from('questions').select('*, category:categories(*)').eq('author_id', user.id).order('created_at', { ascending: false }),
        supabase.from('answers').select('*, question:questions(title)').eq('author_id', user.id).order('created_at', { ascending: false })
      ]);

      if (questionsReq.data) setUserQuestions(questionsReq.data);
      if (answersReq.data) setUserAnswers(answersReq.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio: bio
        })
        .eq('id', user.id);

      if (error) throw error;
      
      toast.success('پرۆفایلەکەت نوێکرایەوە. ڕەنگە پێویست بە نوێکردنەوەی پەڕەکە بکات (Refresh)');
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('هەڵەیەک ڕوویدا لە نوێکردنەوەی پرۆفایل');
    } finally {
      setIsSaving(false);
    }
  };

  if (!sessionChecked || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center h-[calc(100vh-64px)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground text-lg mb-4">پێویستە بچیتە ژوورەوە بۆ بینینی پرۆفایلەکەت</p>
          <Link to="/login"><Button>چوونەژوورەوە</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-xl bg-accent text-accent-foreground">{user.display_name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                {editing ? (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label>ناوی بینەر</Label>
                      <Input value={displayName} onChange={e => setDisplayName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label>بایۆ</Label>
                      <Textarea value={bio} onChange={e => setBio(e.target.value)} className="min-h-[80px]" />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'چاوەڕوان بە...' : 'پاشەکەوتکردن'}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditing(false)} disabled={isSaving}>پاشگەزبوونەوە</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="text-xl font-bold">{user.display_name}</h1>
                    <p className="text-sm text-muted-foreground" dir="ltr">@{user.username}</p>
                    {user.bio && <p className="text-sm mt-2">{user.bio}</p>}
                    <Button size="sm" variant="outline" className="mt-3" onClick={() => setEditing(true)}>
                      دەستکاریکردنی پرۆفایل
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="questions">
          <TabsList className="w-full">
            <TabsTrigger value="questions" className="flex-1">پرسیارەکانم ({userQuestions.length})</TabsTrigger>
            <TabsTrigger value="answers" className="flex-1">وەڵامەکانم ({userAnswers.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="questions" className="space-y-3 mt-4">
            {userQuestions.map(q => (
              <Link key={q.id} to={`/question/${q.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer mb-3">
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-1">{q.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Badge variant="secondary" className="text-xs">{q.category?.name}</Badge>
                      <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> <span dir="ltr">{new Date(q.created_at).toLocaleDateString('ckb')}</span></span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {userQuestions.length === 0 && <p className="text-center text-muted-foreground py-8 border rounded-lg bg-card border-dashed">هێشتا پرسیارت نەکردووە</p>}
          </TabsContent>
          <TabsContent value="answers" className="space-y-3 mt-4">
            {userAnswers.map(a => (
              <Link key={a.id} to={`/question/${a.question_id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer mb-3">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2">وەڵام بۆ: <span className="text-foreground">{a.question?.title}</span></p>
                    <p className="text-sm line-clamp-2">{a.body}</p>
                    <span className="text-xs text-muted-foreground mt-2 block flex justify-between">
                      <span>👍 {a.votes} دەنگ</span>
                      <span dir="ltr">{new Date(a.created_at).toLocaleDateString('ckb')}</span>
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {userAnswers.length === 0 && <p className="text-center text-muted-foreground py-8 border rounded-lg bg-card border-dashed">هێشتا وەڵامت نەداوەتەوە</p>}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Profile;
