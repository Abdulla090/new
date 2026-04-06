import { Link } from 'react-router-dom';
import { Search, MessageSquare, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { supabase } from '@/lib/supabase';
import { Question, Category } from '@/types/database';

const Index = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [catReq, questReq] = await Promise.all([
        supabase.from('categories').select('*'),
        supabase.from('questions').select(`
          *,
          author:profiles(*),
          category:categories(*)
        `).order('created_at', { ascending: false })
      ]);

      if (catReq.data) setCategories(catReq.data);
      if (questReq.data) setQuestions(questReq.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = questions.filter(q => {
    const matchSearch = !search || q.title.includes(search) || q.body.includes(search);
    const matchCat = !selectedCategory || q.category_id === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="گەڕان بۆ پرسیار..."
            className="pr-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            variant={selectedCategory === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            هەموو
          </Button>
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.icon} {cat.name}
            </Button>
          ))}
        </div>

        {/* Questions */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {filtered.map(q => (
                <Link key={q.id} to={`/question/${q.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer mb-4">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h2 className="text-lg font-semibold text-foreground mb-2">{q.title}</h2>
                          <p className="text-muted-foreground text-sm line-clamp-2 mb-3">{q.body}</p>
                          <div className="flex items-center gap-3 flex-wrap">
                            <Badge variant="secondary">{q.category?.icon} {q.category?.name}</Badge>
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <Avatar className="h-5 w-5">
                                <AvatarFallback className="text-[10px]">{q.author?.display_name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span>{q.author?.display_name}</span>
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span dir="ltr">{new Date(q.created_at).toLocaleDateString('ckb')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-muted-foreground py-12">هیچ پرسیارێک نەدۆزرایەوە</p>
              )}
            </>
          )}
        </div>

        {/* FAB */}
        <Link to="/ask">
          <Button className="fixed bottom-6 left-6 rounded-full shadow-lg h-14 px-6 text-base z-50 shadow-primary/20" size="lg">
            <MessageSquare className="ml-2 h-5 w-5" /> پرسیارێک بکە
          </Button>
        </Link>
      </main>
    </div>
  );
};

export default Index;
