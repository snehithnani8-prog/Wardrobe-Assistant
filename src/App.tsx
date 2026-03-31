import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shirt, 
  Plus, 
  Trash2, 
  Sparkles, 
  Calendar, 
  CloudSun, 
  LayoutDashboard, 
  Library, 
  X,
  ChevronRight,
  Info,
  Check,
  Upload,
  Image as ImageIcon,
  LogOut,
  User as UserIcon,
  Mail,
  Lock,
  AlertCircle
} from 'lucide-react';
import { WardrobeItem, Category, Occasion, Weather, User } from './types';
import { CATEGORIES, OCCASIONS, WEATHERS, COLORS } from './constants';
import { cn } from './lib/utils';
import { suggestOutfit } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

// --- Components ---

const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={cn("bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden", className)}>
    {children}
  </div>
);

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className,
  disabled,
  isLoading,
  type = 'button'
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline',
  className?: string,
  disabled?: boolean,
  isLoading?: boolean,
  type?: 'button' | 'submit'
}) => {
  const variants = {
    primary: "bg-black text-white hover:bg-gray-800",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    outline: "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
  };

  return (
    <button 
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        "px-4 py-2.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : children}
    </button>
  );
};

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const Auth = ({ onAuthSuccess }: { onAuthSuccess: (user: User) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data);
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 bg-black text-white rounded-2xl mb-4">
              <Shirt className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-gray-500 mt-2">
              {isLogin ? 'Sign in to access your wardrobe' : 'Start building your digital closet today'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Mail className="w-3 h-3" /> Email Address
              </label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all"
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Lock className="w-3 h-3" /> Password
              </label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <Button type="submit" className="w-full py-4 mt-2" isLoading={isLoading}>
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-semibold text-gray-500 hover:text-black transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'wardrobe' | 'suggest'>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<any>(null);

  // Suggestion Form State
  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [weather, setWeather] = useState<Weather>('Sunny');
  const [timeOfDay, setTimeOfDay] = useState('Morning');

  // Add Item Form State
  const [newItem, setNewItem] = useState<Partial<WardrobeItem>>({
    name: '',
    category: 'Tops',
    color: 'Black',
    occasions: ['Casual'],
    seasons: ['Summer'],
    imageUrl: ''
  });

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchWardrobe();
    }
  }, [user]);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (err) {
      console.error('Auth check failed', err);
    } finally {
      setIsAuthChecking(false);
    }
  };

  const fetchWardrobe = async () => {
    try {
      const res = await fetch('/api/wardrobe');
      if (res.ok) {
        const data = await res.json();
        setWardrobe(data);
      }
    } catch (err) {
      console.error('Failed to fetch wardrobe', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setWardrobe([]);
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name || !user) return;
    
    const item: WardrobeItem = {
      id: crypto.randomUUID(),
      userId: user.id,
      name: newItem.name!,
      category: newItem.category as Category,
      color: newItem.color!,
      occasions: newItem.occasions as Occasion[],
      seasons: newItem.seasons as any[],
      createdAt: Date.now(),
      imageUrl: previewImage || `https://picsum.photos/seed/${newItem.name}/400/400`
    };

    try {
      const res = await fetch('/api/wardrobe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });

      if (res.ok) {
        setWardrobe([item, ...wardrobe]);
        setIsAddModalOpen(false);
        setNewItem({
          name: '',
          category: 'Tops',
          color: 'Black',
          occasions: ['Casual'],
          seasons: ['Summer'],
          imageUrl: ''
        });
        setPreviewImage(null);
      }
    } catch (err) {
      console.error('Failed to add item', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/wardrobe/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setWardrobe(wardrobe.filter(item => item.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete item', err);
    }
  };

  const handleSuggest = async () => {
    if (wardrobe.length === 0) return;
    setIsSuggesting(true);
    const result = await suggestOutfit(wardrobe, occasion, weather, timeOfDay);
    setSuggestion(result);
    setIsSuggesting(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const stats = useMemo(() => {
    const categoriesCount = wardrobe.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: wardrobe.length,
      categories: categoriesCount
    };
  }, [wardrobe]);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={(u) => setUser(u)} />;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 font-sans">
      {/* Sidebar / Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/80 backdrop-blur-xl border border-gray-200 px-4 py-3 rounded-full shadow-lg flex items-center gap-6 md:top-6 md:bottom-auto md:gap-8">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={cn(
            "flex flex-col items-center gap-1 transition-colors",
            activeTab === 'dashboard' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('wardrobe')}
          className={cn(
            "flex flex-col items-center gap-1 transition-colors",
            activeTab === 'wardrobe' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          <Library className="w-6 h-6" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Wardrobe</span>
        </button>
        <button 
          onClick={() => setActiveTab('suggest')}
          className={cn(
            "flex flex-col items-center gap-1 transition-colors",
            activeTab === 'suggest' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          <Sparkles className="w-6 h-6" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Suggest</span>
        </button>
        <div className="w-px h-8 bg-gray-200 mx-2 hidden md:block" />
        <button 
          onClick={handleLogout}
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-red-500 transition-colors"
          title="Logout"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Logout</span>
        </button>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-24 pb-32">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-black text-white rounded-lg">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{user.email}</span>
                  </div>
                  <h1 className="text-4xl font-bold tracking-tight text-gray-900">Wardrobe Assistant</h1>
                  <p className="text-gray-500 mt-2 text-lg">Your digital closet, powered by intelligence.</p>
                </div>
                <Button onClick={() => setIsAddModalOpen(true)} className="w-full md:w-auto">
                  <Plus className="w-5 h-5" /> Add New Item
                </Button>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-black text-white border-none">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <Shirt className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-white/50">Total Items</span>
                  </div>
                  <div className="text-5xl font-light">{stats.total}</div>
                  <p className="mt-4 text-white/60 text-sm">Across {Object.keys(stats.categories).length} categories</p>
                </Card>

                <Card className="p-6 col-span-1 md:col-span-2">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Category Distribution</h3>
                  <div className="flex flex-wrap gap-3">
                    {CATEGORIES.map(cat => (
                      <div key={cat} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-8 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                          <span className="font-medium text-gray-700">{cat}</span>
                          <span className="text-black font-bold">{stats.categories[cat] || 0}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Recent Additions</h2>
                  <Button variant="ghost" onClick={() => setActiveTab('wardrobe')}>
                    View All <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {wardrobe.slice(0, 5).map(item => (
                    <motion.div 
                      layoutId={item.id}
                      key={item.id}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
                    >
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                        <p className="text-white font-bold text-sm truncate">{item.name}</p>
                        <p className="text-white/70 text-[10px] uppercase tracking-wider">{item.category}</p>
                      </div>
                    </motion.div>
                  ))}
                  {wardrobe.length === 0 && (
                    <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                      <Shirt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">Your wardrobe is empty. Start by adding some items!</p>
                    </div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'wardrobe' && (
            <motion.div 
              key="wardrobe"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-3xl font-bold">My Wardrobe</h2>
                <div className="flex items-center gap-2">
                  <Button onClick={() => setIsAddModalOpen(true)}>
                    <Plus className="w-5 h-5" /> Add Item
                  </Button>
                </div>
              </header>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {wardrobe.map(item => (
                  <Card key={item.id} className="group relative flex flex-col">
                    <div className="aspect-[3/4] relative overflow-hidden">
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        onClick={() => handleDeleteItem(item.id)}
                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-gray-900 truncate">{item.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{item.category}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{item.color}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'suggest' && (
            <motion.div 
              key="suggest"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <header className="text-center space-y-4">
                <div className="inline-flex p-3 bg-black text-white rounded-2xl mb-2">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h2 className="text-4xl font-bold tracking-tight">Outfit Suggester</h2>
                <p className="text-gray-500 text-lg">Tell us the context, and our AI will pick the perfect look.</p>
              </header>

              <Card className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Occasion
                    </label>
                    <select 
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value as Occasion)}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all"
                    >
                      {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <CloudSun className="w-4 h-4" /> Weather
                    </label>
                    <select 
                      value={weather}
                      onChange={(e) => setWeather(e.target.value as Weather)}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all"
                    >
                      {WEATHERS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Info className="w-4 h-4" /> Time of Day
                    </label>
                    <select 
                      value={timeOfDay}
                      onChange={(e) => setTimeOfDay(e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Afternoon">Afternoon</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </div>
                </div>

                <div className="mt-10">
                  <Button 
                    onClick={handleSuggest} 
                    className="w-full py-4 text-lg"
                    isLoading={isSuggesting}
                    disabled={wardrobe.length === 0}
                  >
                    {wardrobe.length === 0 ? "Add items to your wardrobe first" : "Generate Suggestion"}
                  </Button>
                </div>
              </Card>

              <AnimatePresence>
                {suggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <Card className="p-8 border-2 border-black/5">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                          <Check className="w-5 h-5" />
                        </div>
                        <h3 className="text-2xl font-bold">AI Recommendation</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                          <div>
                            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Selected Items</h4>
                            <div className="space-y-3">
                              {suggestion.items.map((itemName: string) => {
                                const item = wardrobe.find(w => w.name === itemName);
                                return (
                                  <div key={itemName} className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                                      {item?.imageUrl && <img src={item.imageUrl} alt={itemName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
                                    </div>
                                    <div>
                                      <p className="font-bold text-gray-900">{itemName}</p>
                                      <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">{item?.category || 'Item'}</p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div>
                            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3">Why this works</h4>
                            <div className="prose prose-sm text-gray-600 leading-relaxed">
                              <ReactMarkdown>{suggestion.reasoning}</ReactMarkdown>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3">Styling Tips</h4>
                            <ul className="space-y-3">
                              {suggestion.tips.map((tip: string, i: number) => (
                                <li key={i} className="flex gap-3 text-gray-600 text-sm">
                                  <span className="flex-shrink-0 w-5 h-5 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full mt-0.5">{i+1}</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Add Item Modal */}
      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => {
          setIsAddModalOpen(false);
          setPreviewImage(null);
        }} 
        title="Add Wardrobe Item"
      >
        <div className="space-y-6">
          {/* Image Upload Area */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Item Image</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative aspect-video rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:border-black hover:bg-gray-50 overflow-hidden",
                previewImage && "border-solid border-black"
              )}
            >
              {previewImage ? (
                <>
                  <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="text-white font-bold text-sm flex items-center gap-2">
                      <Upload className="w-4 h-4" /> Change Image
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-gray-100 rounded-full text-gray-400">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-gray-500">Click to upload or drag & drop</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">PNG, JPG, WEBP</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden" 
              accept="image/*"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Item Name</label>
            <input 
              type="text" 
              placeholder="e.g. Blue Linen Shirt"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => setNewItem({ ...newItem, category: c })}
                  className={cn(
                    "px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                    newItem.category === c 
                      ? "bg-black border-black text-white" 
                      : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Color</label>
            <div className="flex flex-wrap gap-3">
              {COLORS.map(c => (
                <button
                  key={c.name}
                  onClick={() => setNewItem({ ...newItem, color: c.name })}
                  title={c.name}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center",
                    newItem.color === c.name ? "border-black scale-110" : "border-transparent"
                  )}
                  style={{ backgroundColor: c.hex }}
                >
                  {newItem.color === c.name && (
                    <Check className={cn("w-4 h-4", c.name === 'White' || c.name === 'Beige' || c.name === 'Yellow' ? "text-black" : "text-white")} />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Occasions</label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map(o => (
                <button
                  key={o}
                  onClick={() => {
                    const current = newItem.occasions || [];
                    const next = current.includes(o) 
                      ? current.filter(x => x !== o)
                      : [...current, o];
                    setNewItem({ ...newItem, occasions: next });
                  }}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-bold transition-all",
                    newItem.occasions?.includes(o) 
                      ? "bg-black text-white" 
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={handleAddItem} className="w-full py-4 mt-4">
            Save to Wardrobe
          </Button>
        </div>
      </Modal>
    </div>
  );
}
