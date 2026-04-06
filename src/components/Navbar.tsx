import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Home, Grid3X3, User, LogOut, LogIn } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 max-w-4xl flex items-center justify-between h-14">
        <Link to="/" className="text-xl font-bold">پرسیار و وەڵام</Link>
        <nav className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-accent hover:text-accent-foreground">
            <Link to="/"><Home className="h-4 w-4 ml-1" /> سەرەتا</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-accent hover:text-accent-foreground">
            <Link to="/categories"><Grid3X3 className="h-4 w-4 ml-1" /> بەشەکان</Link>
          </Button>
          {isAuthenticated ? (
            <>
              <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-accent hover:text-accent-foreground">
                <Link to="/profile">
                  <Avatar className="h-5 w-5 ml-1">
                    <AvatarFallback className="text-[10px] bg-accent text-accent-foreground">{user?.display_name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  پرۆفایل
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground hover:bg-accent hover:text-accent-foreground">
                <LogOut className="h-4 w-4 ml-1" /> دەرچوون
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-accent hover:text-accent-foreground">
              <Link to="/login"><LogIn className="h-4 w-4 ml-1" /> چوونەژوورەوە</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
