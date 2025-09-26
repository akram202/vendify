import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Heart, MapPin, Star, Share2, MessageCircle, ShoppingCart, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SlidingAds from '@/components/SlidingAds';
import RecommendedProducts from '@/components/RecommendedProducts';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/useCart';

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  original_price?: number;
  location?: string;
  images: string[];
  condition: string;
  brand?: string;
  seller_id: string;
  views: number;
  created_at: string;
  profiles?: {
    full_name: string;
    rating: number;
    total_reviews: number;
    avatar_url?: string;
  };
  categories?: {
    name: string;
  };
}

const ProductDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { toast } = useToast();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (productId) {
      fetchProduct();
      incrementViews();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          profiles:seller_id (
            full_name,
            rating,
            total_reviews,
            avatar_url
          ),
          categories:category_id (
            name
          )
        `)
        .eq('id', productId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        navigate('/404');
        return;
      }
      
      setProduct(data);
      
    } catch (error) {
      console.error('Error fetching product:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تحميل المنتج",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const incrementViews = async () => {
    try {
      const { data } = await supabase
        .from('products')
        .select('views')
        .eq('id', productId)
        .single();
        
      if (data) {
        await supabase
          .from('products')
          .update({ views: data.views + 1 })
          .eq('id', productId);
      }
    } catch (error) {
      console.error('Error incrementing views:', error);
    }
  };

  const handleContactSeller = () => {
    if (!user) {
      toast({
        title: "مطلوب تسجيل الدخول",
        description: "يرجى تسجيل الدخول للتواصل مع البائع",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }
    
    if (user.id === product?.seller_id) {
      toast({
        title: "تنبيه",
        description: "لا يمكنك التواصل مع نفسك",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to messages page with seller and product info
    navigate(`/messages?receiver=${product?.seller_id}&product=${product?.id}`);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "تم النسخ",
      description: "تم نسخ رابط المنتج",
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-xl">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header user={user} onSignOut={signOut} />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">المنتج غير موجود</h1>
          <Button onClick={() => navigate('/')}>العودة للرئيسية</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onSignOut={signOut} />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-6 flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(-1)}
            className="p-0 h-auto"
          >
            <ArrowLeft className="w-4 h-4 ml-1" />
            رجوع
          </Button>
          <span>/</span>
          <span 
            className="cursor-pointer hover:text-primary"
            onClick={() => navigate('/')}
          >
            الرئيسية
          </span>
          {product.categories && (
            <>
              <span>/</span>
              <span>{product.categories.name}</span>
            </>
          )}
        </nav>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[selectedImageIndex] || product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/placeholder.svg';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400">لا توجد صورة</span>
                </div>
              )}
            </div>
            
            {/* Image thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                      selectedImageIndex === index ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.svg';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-4">{product.title}</h1>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-primary">
                    {product.price.toLocaleString()} دج
                  </span>
                  {product.original_price && product.original_price > product.price && (
                    <span className="text-lg text-muted-foreground line-through">
                      {product.original_price.toLocaleString()} دج
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{product.location || 'غير محدد'}</span>
                </div>
                <span>•</span>
                <span>{product.views} مشاهدة</span>
                <span>•</span>
                <span>{new Date(product.created_at).toLocaleDateString('ar-DZ')}</span>
              </div>

              <div className="flex gap-2 mb-6">
                <Badge variant="secondary">{product.condition}</Badge>
                {product.brand && <Badge variant="outline">{product.brand}</Badge>}
                {product.categories && <Badge variant="outline">{product.categories.name}</Badge>}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Primary Actions */}
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={() => addToCart(product)}
                  className="flex-1"
                  size="lg"
                  disabled={user?.id === product.seller_id}
                >
                  <ShoppingCart className="w-5 h-5 ml-2" />
                  {user?.id === product.seller_id ? 'منتجك | Your Product' : 'أضف للسلة | Add to Cart'}
                </Button>
                
                <Button 
                  onClick={handleContactSeller}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                >
                  <MessageCircle className="w-5 h-5 ml-2" />
                  تواصل مع البائع
                </Button>
              </div>
              
              {/* Secondary Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={() => navigate(`/checkout/${product.id}`)}
                  variant="outline"
                  size="lg"
                  className="flex-1"
                >
                  اشتري الآن | Buy Now
                </Button>
                
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => toggleFavorite(product.id)}
                  className="flex-1"
                >
                  <Heart 
                    className={`w-5 h-5 ml-2 ${isFavorite(product.id) ? 'fill-red-500 text-red-500' : ''}`} 
                  />
                  {isFavorite(product.id) ? 'مضاف للمفضلة' : 'أضف للمفضلة'}
                </Button>
                
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleShare}
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Seller Info */}
            {product.profiles && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">معلومات البائع</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      {product.profiles.avatar_url ? (
                        <img 
                          src={product.profiles.avatar_url} 
                          alt={product.profiles.full_name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-500 font-semibold">
                          {product.profiles.full_name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{product.profiles.full_name}</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">
                          {product.profiles.rating.toFixed(1)} ({product.profiles.total_reviews} تقييم)
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Description */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3">الوصف</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{product.description}</p>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Recommended Products */}
        <RecommendedProducts 
          currentProductId={product.id}
          categoryId={product.categories?.id}
          className="mt-12"
        />
      </div>
      
      <Footer />
    </div>
  );
};

export default ProductDetail;