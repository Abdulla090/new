import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Category } from '@/types/database';
import { Loader2 } from 'lucide-react';

interface CategoryWithCount extends Category {
  q_count: number;
}

const Categories = () => {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data: cats } = await supabase.from('categories').select('*');
      const { data: qCounts } = await supabase.rpc('get_category_counts') || { data: null };
      
      if (cats) {
        // Fallback since we don't have the RPC yet, just show 0
        const catsWithCounts = cats.map(cat => ({
          ...cat,
          q_count: 0
        }));
        setCategories(catsWithCounts);
      }
      setIsLoading(false);
    };
    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <h1 className="text-2xl font-bold mb-6">بەشەکان</h1>
        
        {isLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map(cat => {
              return (
                <Link key={cat.id} to={`/?category=${cat.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                    <CardContent className="p-6 text-center">
                      <span className="text-4xl mb-3 block">{cat.icon}</span>
                      <h2 className="text-lg font-semibold mb-1">{cat.name}</h2>
                      <p className="text-sm text-muted-foreground mb-2">{cat.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Categories;
