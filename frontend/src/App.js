import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Switch } from "./components/ui/switch";
import { Label } from "./components/ui/label";
import { Toaster } from "./components/ui/toaster";
import { useToast } from "./hooks/use-toast";
import { 
  Code, Coffee, Globe, Server, Database, Zap, ArrowRight, Github, Linkedin, Twitter, Mail, 
  User, BookOpen, Settings, LogOut, Edit, Trash2, Plus, Sparkles, Calendar, Clock, Tag,
  ArrowLeft, Instagram, Phone, MapPin, ExternalLink, Menu, X
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Matrix-style background component
const MatrixBackground = () => {
  useEffect(() => {
    const canvas = document.getElementById('matrix-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz123456789@#$%^&*()*&^%+-/~{[|`]}";
    const matrixArray = matrix.split("");
    const fontSize = 10;
    const columns = canvas.width / fontSize;
    const drops = [];

    for (let x = 0; x < columns; x++) {
      drops[x] = 1;
    }

    function draw() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0F4';
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }

    const interval = setInterval(draw, 35);
    return () => clearInterval(interval);
  }, []);

  return <canvas id="matrix-canvas" className="fixed inset-0 z-0 opacity-10"></canvas>;
};

// Navigation Component
const Navigation = ({ personalInfo }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-700">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-white hover:text-emerald-400 transition-colors">
            {personalInfo?.first_name} {personalInfo?.last_name}
          </Link>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <Link to="/" className="text-slate-300 hover:text-emerald-400 transition-colors">Ana Sayfa</Link>
            <Link to="/blog" className="text-slate-300 hover:text-emerald-400 transition-colors">Blog</Link>
            <a href="#iletisim" className="text-slate-300 hover:text-emerald-400 transition-colors">İletişim</a>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white hover:text-emerald-400 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-slate-700">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="text-slate-300 hover:text-emerald-400 transition-colors" onClick={() => setIsMenuOpen(false)}>Ana Sayfa</Link>
              <Link to="/blog" className="text-slate-300 hover:text-emerald-400 transition-colors" onClick={() => setIsMenuOpen(false)}>Blog</Link>
              <a href="#iletisim" className="text-slate-300 hover:text-emerald-400 transition-colors" onClick={() => setIsMenuOpen(false)}>İletişim</a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

// Hero Section Component
const Hero = ({ personalInfo, settings }) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <MatrixBackground />
      <div className="relative z-10 container mx-auto px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="animate-fade-in-up">
            <div className="mb-8">
              <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 flex items-center justify-center text-4xl font-bold text-white">
                {personalInfo?.first_name?.[0]}{personalInfo?.last_name?.[0]}
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 font-['Source_Code_Pro']">
              {personalInfo?.first_name} {personalInfo?.last_name}
            </h1>
            
            <h2 className="text-2xl md:text-3xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent mb-6">
              {personalInfo?.title || "Full Stack Developer"}
            </h2>
            
            <p className="text-lg md:text-xl text-slate-300 mb-8 leading-relaxed max-w-2xl mx-auto">
              {personalInfo?.bio || "Modern web teknolojileri ile yaratıcı çözümler geliştiren tutkulu bir yazılım geliştirici."}
            </p>

            <div className="flex justify-center space-x-6 mb-8">
              {personalInfo?.github && (
                <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" 
                   className="text-slate-400 hover:text-emerald-400 transition-colors transform hover:scale-110">
                  <Github className="w-8 h-8" />
                </a>
              )}
              {personalInfo?.instagram && (
                <a href={personalInfo.instagram} target="_blank" rel="noopener noreferrer"
                   className="text-slate-400 hover:text-emerald-400 transition-colors transform hover:scale-110">
                  <Instagram className="w-8 h-8" />
                </a>
              )}
              {personalInfo?.linkedin && (
                <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer"
                   className="text-slate-400 hover:text-emerald-400 transition-colors transform hover:scale-110">
                  <Linkedin className="w-8 h-8" />
                </a>
              )}
              {personalInfo?.twitter && (
                <a href={personalInfo.twitter} target="_blank" rel="noopener noreferrer"
                   className="text-slate-400 hover:text-emerald-400 transition-colors transform hover:scale-110">
                  <Twitter className="w-8 h-8" />
                </a>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="#iletisim">
                <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-semibold px-8 py-3 rounded-full transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                  İletişime Geç
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
              <Link to="/blog">
                <Button size="lg" variant="outline" className="border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 font-semibold px-8 py-3 rounded-full transform hover:scale-105 transition-all duration-300">
                  Blog Yazılarım
                  <BookOpen className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Skills Section Component
const Skills = ({ settings }) => {
  const skillCategories = [
    {
      title: "Frontend",
      icon: <Globe className="w-8 h-8" />,
      skills: ["React", "TypeScript", "Tailwind CSS", "Next.js"],
      color: "from-blue-400 to-cyan-400"
    },
    {
      title: "Backend",
      icon: <Server className="w-8 h-8" />,
      skills: ["Node.js", "FastAPI", "Express", "Python"],
      color: "from-emerald-400 to-green-400"
    },
    {
      title: "Veritabanı",
      icon: <Database className="w-8 h-8" />,
      skills: ["MongoDB", "PostgreSQL", "Redis", "SQLite"],
      color: "from-purple-400 to-pink-400"
    },
    {
      title: "DevOps",
      icon: <Zap className="w-8 h-8" />,
      skills: ["Docker", "AWS", "Git", "CI/CD"],
      color: "from-orange-400 to-red-400"
    }
  ];

  return (
    <section className="py-20 bg-slate-950">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 font-['Source_Code_Pro']">
            Teknik Yetenekler
          </h2>
          <p className="text-xl text-slate-400">
            Modern teknolojilerle ölçeklenebilir uygulamalar geliştiriyorum
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {skillCategories.map((category, index) => (
            <Card key={category.title} className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:scale-105 group">
              <CardHeader className="text-center">
                <div className={`mx-auto p-4 rounded-full bg-gradient-to-r ${category.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {category.icon}
                </div>
                <CardTitle className="text-white text-xl">{category.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {category.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="w-full justify-center py-2 bg-slate-800 text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-400 transition-colors">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Services Section Component
const Services = ({ settings }) => {
  const services = settings?.services || [
    {
      title: "Web Uygulama Geliştirme",
      description: "Modern teknolojilerle ölçeklenebilir web uygulamaları",
      icon: "globe"
    },
    {
      title: "API Geliştirme", 
      description: "RESTful ve GraphQL API tasarımı ve geliştirme",
      icon: "server"
    }
  ];

  const getIcon = (iconName) => {
    const icons = {
      globe: <Globe className="w-8 h-8" />,
      server: <Server className="w-8 h-8" />,
      database: <Database className="w-8 h-8" />,
      zap: <Zap className="w-8 h-8" />
    };
    return icons[iconName] || <Code className="w-8 h-8" />;
  };

  return (
    <section className="py-20 bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 font-['Source_Code_Pro']">
            Hizmetlerim
          </h2>
          <p className="text-xl text-slate-400">
            Projeleriniz için sunduğum profesyonel çözümler
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:scale-105 group">
              <CardHeader className="text-center">
                <div className="mx-auto p-4 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 text-white mb-4 group-hover:scale-110 transition-transform duration-300">
                  {getIcon(service.icon)}
                </div>
                <CardTitle className="text-white text-lg">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-400 text-center text-sm">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Contact Section Component
const Contact = ({ personalInfo }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast({
      title: "Mesaj Gönderildi!",
      description: "Mesajınız için teşekkürler. En kısa sürede size dönüş yapacağım.",
    });
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <section id="iletisim" className="py-20 bg-slate-900">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 font-['Source_Code_Pro']">
            İletişim
          </h2>
          <p className="text-xl text-slate-400 mb-12">
            Projeleriniz için birlikte çalışalım
          </p>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Mesaj Gönder</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    placeholder="Adınız Soyadınız"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="bg-slate-900 border-slate-600 text-white"
                    required
                  />
                  <Input
                    type="email"
                    placeholder="E-posta Adresiniz"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="bg-slate-900 border-slate-600 text-white"
                    required
                  />
                  <Textarea
                    placeholder="Mesajınız"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className="bg-slate-900 border-slate-600 text-white min-h-[120px]"
                    required
                  />
                  <Button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600">
                    <Mail className="w-4 h-4 mr-2" />
                    Mesaj Gönder
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            <div className="space-y-6">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <Mail className="w-8 h-8 text-emerald-400" />
                    <div>
                      <p className="text-white font-semibold">E-posta</p>
                      <p className="text-slate-400">{personalInfo?.email || "info@example.com"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {personalInfo?.phone && (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-4">
                      <Phone className="w-8 h-8 text-emerald-400" />
                      <div>
                        <p className="text-white font-semibold">Telefon</p>
                        <p className="text-slate-400">{personalInfo.phone}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {personalInfo?.location && (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-4">
                      <MapPin className="w-8 h-8 text-emerald-400" />
                      <div>
                        <p className="text-white font-semibold">Konum</p>
                        <p className="text-slate-400">{personalInfo.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <Coffee className="w-8 h-8 text-emerald-400" />
                    <div>
                      <p className="text-white font-semibold">Durum</p>
                      <Badge className="bg-emerald-500/20 text-emerald-400">Yeni Projeler İçin Müsait</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Blog List Page Component
const BlogListPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${API}/blog?published_only=true`);
        setPosts(response.data);
      } catch (error) {
        console.error('Blog yazıları yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 pt-24 flex items-center justify-center">
        <div className="text-white text-xl">Blog yazıları yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24">
      <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 font-['Source_Code_Pro']">
            Blog Yazılarım
          </h1>
          <p className="text-xl text-slate-400">
            Web geliştirme ve teknoloji üzerine yazılarım
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">Henüz yayımlanmış blog yazısı bulunmuyor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <Link key={post.id} to={`/blog/${post.id}`}>
                <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:scale-105 group overflow-hidden h-full">
                  {post.image_url && (
                    <div className="h-48 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 overflow-hidden">
                      <img 
                        src={post.image_url} 
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="outline" className="text-emerald-400 border-emerald-400/50">
                        {post.category}
                      </Badge>
                      {post.tags?.slice(0, 2).map(tag => (
                        <Badge key={tag} variant="secondary" className="bg-slate-800 text-slate-300">
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <CardTitle className="text-white hover:text-emerald-400 transition-colors line-clamp-2">
                      {post.title}
                    </CardTitle>
                    <CardDescription className="text-slate-400 line-clamp-3">
                      {post.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(post.created_at)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {Math.ceil(post.content.length / 1000)} dk okuma
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Blog Detail Page Component  
const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`${API}/blog/${id}`);
        setPost(response.data);
      } catch (error) {
        console.error('Blog yazısı yüklenirken hata:', error);
        setError('Blog yazısı bulunamadı');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const cleanContent = (content) => {
    // AI'dan gelen JSON formatını temizle
    if (content.includes('```json')) {
      try {
        const jsonMatch = content.match(/```json\s*\n?(.*?)\n?```/s);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[1]);
          return parsed.content || content;
        }
      } catch (e) {
        console.error('JSON parse hatası:', e);
      }
    }
    return content;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 pt-24 flex items-center justify-center">
        <div className="text-white text-xl">Blog yazısı yükleniyor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 pt-24 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">{error}</h1>
          <Button onClick={() => navigate('/blog')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Blog Listesine Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24">
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <Button 
            onClick={() => navigate('/blog')} 
            variant="ghost" 
            className="text-slate-400 hover:text-emerald-400 mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Blog Listesine Dön
          </Button>

          <article className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden">
            {post.image_url && (
              <div className="h-64 md:h-96 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20">
                <img 
                  src={post.image_url} 
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <div className="p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="outline" className="text-emerald-400 border-emerald-400/50">
                  {post.category}
                </Badge>
                {post.tags?.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-slate-800 text-slate-300">
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>

              <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 font-['Source_Code_Pro']">
                {post.title}
              </h1>

              <div className="flex items-center justify-between text-slate-400 mb-8 pb-8 border-b border-slate-700">
                <div className="flex items-center space-x-6">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    {formatDate(post.created_at)}
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    {Math.ceil(post.content.length / 1000)} dakika okuma
                  </div>
                </div>
              </div>

              <div 
                className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-headings:font-['Source_Code_Pro'] prose-p:text-slate-300 prose-a:text-emerald-400 prose-strong:text-white prose-code:text-emerald-400 prose-pre:bg-slate-800 prose-pre:border prose-pre:border-slate-700"
                dangerouslySetInnerHTML={{ __html: cleanContent(post.content) }}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

// Admin Login Component
const AdminLogin = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/admin/login`, credentials);
      localStorage.setItem('admin_token', response.data.access_token);
      onLogin(response.data.access_token);
      toast({
        title: "Giriş Başarılı",
        description: "Admin paneline hoş geldiniz!",
      });
    } catch (error) {
      toast({
        title: "Giriş Başarısız",
        description: "Kullanıcı adı veya şifre hatalı.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-6">
      <Card className="w-full max-w-md bg-slate-900/50 border-slate-700">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-white">Admin Girişi</CardTitle>
          <CardDescription className="text-slate-400">
            Admin paneline erişim için giriş yapın
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              placeholder="Kullanıcı Adı"
              value={credentials.username}
              onChange={(e) => setCredentials({...credentials, username: e.target.value})}
              className="bg-slate-800 border-slate-600 text-white"
              required
            />
            <Input
              type="password"
              placeholder="Şifre"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              className="bg-slate-800 border-slate-600 text-white"
              required
            />
            <Button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500" disabled={loading}>
              <User className="w-4 h-4 mr-2" />
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

// Admin Panel Component
const AdminPanel = ({ token, onLogout }) => {
  const [posts, setPosts] = useState([]);
  const [personalInfo, setPersonalInfo] = useState(null);
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('blog');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API}/blog`);
      setPosts(response.data);
    } catch (error) {
      toast({
        title: "Hata",
        description: "Blog yazıları yüklenemedi",
        variant: "destructive",
      });
    }
  };

  const fetchPersonalInfo = async () => {
    try {
      const response = await axios.get(`${API}/personal-info`);
      setPersonalInfo(response.data);
    } catch (error) {
      console.error('Kişisel bilgiler yüklenemedi:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API}/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Site ayarları yüklenemedi:', error);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchPersonalInfo();
    fetchSettings();
  }, []);

  const generateAIBlog = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/blog/ai-generate`, {
        topic: "Modern Web Geliştirme Teknikleri",
        category: "Geliştirme",
        tags: ["Web Geliştirme", "Modern Teknikler", "JavaScript", "React"],
        language: "tr"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPosts([response.data, ...posts]);
      toast({
        title: "AI Blog Oluşturuldu!",
        description: "Yeni bir blog yazısı AI tarafından oluşturuldu.",
      });
    } catch (error) {
      toast({
        title: "Oluşturma Başarısız",
        description: "AI blog yazısı oluşturulamadı. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (postId, published) => {
    try {
      await axios.put(`${API}/admin/blog/${postId}`, { published: !published }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPosts();
      toast({
        title: published ? "Yazı Yayından Kaldırıldı" : "Yazı Yayımlandı",
        description: `Blog yazısı ${published ? 'yayından kaldırıldı' : 'yayımlandı'}.`,
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Yazı durumu güncellenemedi",
        variant: "destructive",
      });
    }
  };

  const deletePost = async (postId) => {
    try {
      await axios.delete(`${API}/admin/blog/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPosts();
      toast({
        title: "Yazı Silindi",
        description: "Blog yazısı başarıyla silindi.",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Yazı silinemedi",
        variant: "destructive",
      });
    }
  };

  const updatePersonalInfo = async (data) => {
    try {
      await axios.put(`${API}/admin/personal-info`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPersonalInfo();
      toast({
        title: "Güncellendi",
        description: "Kişisel bilgiler başarıyla güncellendi.",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Bilgiler güncellenemedi",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Admin Paneli</h1>
          <Button onClick={onLogout} variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
            <LogOut className="w-4 h-4 mr-2" />
            Çıkış Yap
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="blog" className="data-[state=active]:bg-slate-700">
              <BookOpen className="w-4 h-4 mr-2" />
              Blog Yönetimi
            </TabsTrigger>
            <TabsTrigger value="personal" className="data-[state=active]:bg-slate-700">
              <User className="w-4 h-4 mr-2" />
              Kişisel Bilgiler
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-slate-700">
              <Settings className="w-4 h-4 mr-2" />
              Site Ayarları
            </TabsTrigger>
          </TabsList>

          <TabsContent value="blog" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">Blog Yazıları</h2>
              <Button onClick={generateAIBlog} disabled={loading} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                <Sparkles className="w-4 h-4 mr-2" />
                {loading ? 'AI Blog Oluşturuluyor...' : 'AI ile Blog Oluştur'}
              </Button>
            </div>

            <div className="grid gap-6">
              {posts.map((post) => (
                <Card key={post.id} className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-white">{post.title}</CardTitle>
                        <CardDescription className="text-slate-400 mt-2">
                          {post.excerpt}
                        </CardDescription>
                        <div className="flex items-center gap-4 mt-4">
                          <Badge variant={post.published ? "default" : "secondary"}>
                            {post.published ? "Yayımlandı" : "Taslak"}
                          </Badge>
                          <Badge variant="outline" className="text-emerald-400 border-emerald-400/50">
                            {post.category}
                          </Badge>
                          <span className="text-slate-500 text-sm">
                            {new Date(post.created_at).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => togglePublish(post.id, post.published)}
                          className="border-slate-600"
                        >
                          {post.published ? 'Yayından Kaldır' : 'Yayımla'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deletePost(post.id)}
                          className="border-red-600 text-red-400 hover:bg-red-600/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="personal">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Kişisel Bilgiler</CardTitle>
                <CardDescription className="text-slate-400">
                  Ana sayfada görünen kişisel bilgilerinizi yönetin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white">Ad</Label>
                    <Input
                      value={personalInfo?.first_name || ''}
                      onChange={(e) => setPersonalInfo({...personalInfo, first_name: e.target.value})}
                      className="bg-slate-900 border-slate-600 text-white mt-2"
                      placeholder="Adınız"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Soyad</Label>
                    <Input
                      value={personalInfo?.last_name || ''}
                      onChange={(e) => setPersonalInfo({...personalInfo, last_name: e.target.value})}
                      className="bg-slate-900 border-slate-600 text-white mt-2"
                      placeholder="Soyadınız"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-white">Unvan</Label>
                  <Input
                    value={personalInfo?.title || ''}
                    onChange={(e) => setPersonalInfo({...personalInfo, title: e.target.value})}
                    className="bg-slate-900 border-slate-600 text-white mt-2"
                    placeholder="Full Stack Developer"
                  />
                </div>
                <div>
                  <Label className="text-white">Biyografi</Label>
                  <Textarea
                    value={personalInfo?.bio || ''}
                    onChange={(e) => setPersonalInfo({...personalInfo, bio: e.target.value})}
                    className="bg-slate-900 border-slate-600 text-white mt-2"
                    placeholder="Kendinizi tanıtın..."
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white">Instagram</Label>
                    <Input
                      value={personalInfo?.instagram || ''}
                      onChange={(e) => setPersonalInfo({...personalInfo, instagram: e.target.value})}
                      className="bg-slate-900 border-slate-600 text-white mt-2"
                      placeholder="https://instagram.com/kullaniciadi"
                    />
                  </div>
                  <div>
                    <Label className="text-white">GitHub</Label>
                    <Input
                      value={personalInfo?.github || ''}
                      onChange={(e) => setPersonalInfo({...personalInfo, github: e.target.value})}
                      className="bg-slate-900 border-slate-600 text-white mt-2"
                      placeholder="https://github.com/kullaniciadi"
                    />
                  </div>
                </div>
                <Button 
                  onClick={() => updatePersonalInfo(personalInfo)}
                  className="bg-gradient-to-r from-emerald-500 to-cyan-500"
                >
                  Bilgileri Güncelle
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Site Ayarları</CardTitle>
                <CardDescription className="text-slate-400">
                  Web sitenizin genel ayarlarını yönetin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-white">Site Başlığı</Label>
                  <Input
                    value={settings?.site_title || ''}
                    className="bg-slate-900 border-slate-600 text-white mt-2"
                    placeholder="Site Başlığı"
                  />
                </div>
                <div>
                  <Label className="text-white">Site Açıklaması</Label>
                  <Textarea
                    value={settings?.site_description || ''}
                    className="bg-slate-900 border-slate-600 text-white mt-2"
                    placeholder="Site Açıklaması"
                  />
                </div>
                <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500">
                  Ayarları Kaydet
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Main Home Component
const Home = () => {
  const [personalInfo, setPersonalInfo] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [personalResponse, settingsResponse] = await Promise.all([
          axios.get(`${API}/personal-info`),
          axios.get(`${API}/settings`)
        ]);
        setPersonalInfo(personalResponse.data);
        setSettings(settingsResponse.data);
      } catch (error) {
        console.error('Veri yüklenirken hata:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navigation personalInfo={personalInfo} />
      <Hero personalInfo={personalInfo} settings={settings} />
      <Skills settings={settings} />
      <Services settings={settings} />
      <Contact personalInfo={personalInfo} />
    </div>
  );
};

// Main App Component
function App() {
  const [adminToken, setAdminToken] = useState(localStorage.getItem('admin_token'));

  const handleLogin = (token) => {
    setAdminToken(token);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setAdminToken(null);
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:id" element={<BlogDetailPage />} />
          <Route 
            path="/admin" 
            element={
              adminToken ? (
                <AdminPanel token={adminToken} onLogout={handleLogout} />
              ) : (
                <AdminLogin onLogin={handleLogin} />
              )
            } 
          />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;