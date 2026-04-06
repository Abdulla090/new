import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Category } from '@/types/database';
import Navbar from '@/components/Navbar';
import { toast } from 'sonner';

const AskQuestion = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user, isAuthenticated, sessionChecked } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionChecked && !isAuthenticated) {
      toast.error('پێویستە بچیتە ژوورەوە بۆ پرسیارکردن');
      navigate('/login');
    }
  }, [isAuthenticated, sessionChecked, navigate]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('categories').select('*');
      if (data) {
        setCategories(data);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !categoryId || !user) return;
    
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('questions')
        .insert([
          {
            title,
            body,
            category_id: categoryId,
            author_id: user.id
          }
        ])
        .select()
        .single();
        
      if (error) throw error;
      
      navigate(`/question/${data.id}`);
      toast.success('پرسیارەکەت بە سەرکەوتوویی بڵاوکرایەوە');
    } catch (error) {
      console.error('Error asking question:', error);
      toast.error('هەڵەیەک ڕوویدا لە بڵاوکردنەوەی پرسیارەکە');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!sessionChecked) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>پرسیارێکی نوێ بکە</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">ناونیشانی پرسیار</Label>
                <Input id="title" placeholder="پرسیارەکەت بە کورتی بنووسە" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">بەش</Label>
                <Select value={categoryId} onValueChange={setCategoryId} required>
                  <SelectTrigger className="text-right flex flex-row-reverse justify-between">
                    <SelectValue placeholder="بەشێک هەڵبژێرە" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id} className="text-right flex flex-row-reverse justify-start">
                        <span className="ml-2">{cat.icon}</span> {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">وردەکاری پرسیار</Label>
                <Textarea id="body" placeholder="پرسیارەکەت بە وردی ڕوون بکەرەوە..." className="min-h-[150px]" value={body} onChange={e => setBody(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'چاوەڕوان بە...' : 'ناردنی پرسیار'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AskQuestion;
