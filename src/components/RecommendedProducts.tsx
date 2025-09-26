import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Heart, ShoppingCart, Star, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useFavorites } from '@/hooks/useFavorites';
import { useCart } from '@/hooks/useCart';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: string;
  title: string;
  price: number;
  original_price?: number;
  images: string[];
  condition: string;
  location?: string;
  seller_id: string;
  profiles?: {
    full_name: string;
    rating: number;
  };
}

interface RecommendedProductsProps {
  currentProductId: string;
  categoryId?: string;
  className?: string;
}

const RecommendedProducts = ({ currentProductId, categoryId, className = '' }: RecommendedProductsProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const itemsPerView = 4;
  const maxIndex = Math.max(0, products.length - itemsPerView);

  useEffect(() => {
    fetchRecommendedProducts();
  }, [currentProductId, categoryId]);

  const fetchRecommendedProducts = async () => {
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          profiles:seller_id (full_name, rating)
        `)
        .eq('status', 'active')
        .neq('id', currentProductId)
        .limit(12);

      // If we have a category, prioritize products from the same category
      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      // If we don't have enough products from the same category, fetch more from other categories
      if (data && data.length < 8 && categoryId) {
        const { data: moreProducts, error: moreError } = await supabase
          .from('products')
          .select(`
            *,
            profiles:seller_id (full_name, rating)
          `)
          .eq('status', 'active')
          .neq('id', currentProductId)
          .neq('category_id', categoryId)
          .limit(12 - data.length)
          .order('views', { ascending: false });

        if (!moreError && moreProducts) {
          setProducts([...data, ...moreProducts]);
        } else {
          setProducts(data || []);
        }
      } else {
        setProducts(data || []);
      }
    } catch (error) {
      console.error('Error fetching recommended products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  if (loading) {
    return (
      <div className={`bg-gray-50 py-8 ${className}`}>
        <div className="container mx-auto px-4">
          <h3 className="text-xl font-bold mb-6">منتجات مقترحة | Recommended Products</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="w-full h-48 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div className={`bg-gray-50 py-8 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">منتجات مقترحة | Recommended Products</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevSlide}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={nextSlide}
              disabled={currentIndex >= maxIndex}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <div 
            className="flex transition-transform duration-300 ease-in-out gap-4"
            style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
          >
            {products.map((product) => (
              <div key={product.id} className="flex-shrink-0 w-full md:w-1/4">
                <Card 
                  className="group hover:shadow-lg transition-all duration-300 border-0 bg-white overflow-hidden cursor-pointer h-full"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="relative">
                    <div className="aspect-square bg-gray-100 relative overflow-hidden">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm hover:bg-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(product.id);
                      }}
                    >
                      <Heart 
                        className={`w-4 h-4 ${isFavorite(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} 
                      />
                    </Button>
                  </div>
                  
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-sm mb-2 line-clamp-2 leading-tight">
                      {product.title}
                    </h4>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg font-bold text-primary">
                        {product.price.toLocaleString()} دج
                      </span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-xs text-muted-foreground line-through">
                          {product.original_price.toLocaleString()} دج
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>{product.location || 'غير محدد'}</span>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {product.condition}
                      </span>
                      {product.profiles && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{product.profiles.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      أضف للسلة
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Dots indicator for mobile */}
        <div className="flex justify-center mt-4 md:hidden">
          {Array.from({ length: Math.ceil(products.length / itemsPerView) }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full mx-1 transition-colors ${
                index === currentIndex ? 'bg-primary' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecommendedProducts;