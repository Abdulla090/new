import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const { signup, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت'); return; }
    try {
      const data = await signup(email, password, username, displayName);
      if (data?.user && !data.session) {
        // Email confirmation required
        setError('پێویستە ئیمەیلەکەت پشتڕاست بکەیتەوە. تکایە سەیری ئیمەیلەکەت بکە (Inbox/Spam).');
        return;
      }
      navigate('/');
    } catch {
      setError('کێشەیەک ڕوویدا لە تۆمارکردن');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">تۆمارکردن</CardTitle>
          <CardDescription>هەژمارێکی نوێ دروست بکە</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
            <div className="space-y-2">
              <Label htmlFor="displayName">ناوی بینەر</Label>
              <Input id="displayName" placeholder="ناوت بنووسە" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">ناوی بەکارهێنەر</Label>
              <Input id="username" placeholder="username" dir="ltr" value={username} onChange={e => setUsername(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">ئیمەیل</Label>
              <Input id="email" type="email" placeholder="name@example.com" dir="ltr" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">وشەی نهێنی</Label>
              <Input id="password" type="password" placeholder="••••••••" dir="ltr" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'چاوەڕوان بە...' : 'تۆمارکردن'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              هەژمارت هەیە؟{' '}
              <Link to="/login" className="text-accent-foreground font-medium hover:underline">
                چوونەژوورەوە
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;
