import { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Star, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/useCart';

const FeaturedProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const { addToCart } = useCart();

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      setError(null);
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          profiles!products_seller_id_fkey(full_name, rating, total_reviews),
          categories(name)
        `)
        .eq('is_featured', true)
        .eq('status', 'active')
        .limit(8);

      if (error) throw error;

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Unable to load featured products. Please check your internet connection.');
      
      // Show user-friendly error message
      toast({
        title: "Connection Error",
        description: "Unable to load featured products. Please check your internet connection and try again.",
        variant: "destructive",
      });
      
      // Set empty products array as fallback
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">منتجات مميزة | Featured Products</h2>
            <p className="text-muted-foreground">Loading featured products...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">منتجات مميزة | Featured Products</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchFeaturedProducts} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">منتجات مميزة | Featured Products</h2>
            <p className="text-muted-foreground">
              اكتشف أحدث المنتجات من البائعين المتميزين
            </p>
          </div>
          <Button variant="outline">عرض الكل | View All</Button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No featured products available at the moment.</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card 
              key={product.id} 
              className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-0 bg-white cursor-pointer"
              onClick={() => window.location.href = `/product/${product.id}`}
            >
              <div className="relative">
                <img
                  src={product.images?.[0] || '/placeholder.svg'}
                  alt={product.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <Badge className="bg-primary text-white">{product.condition}</Badge>
                  {product.original_price && (
                    <Badge className="bg-vendfy-red text-white">
                      {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                    </Badge>
                  )}
                  {product.is_featured && (
                    <Badge className="bg-vendfy-orange text-white">Featured</Badge>
                  )}
                </div>

                {/* Favorite button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-3 right-3 w-8 h-8 p-0 bg-white/80 hover:bg-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(product.id);
                  }}
                >
                  <Heart className={`w-4 h-4 ${isFavorite(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                </Button>
              </div>

              <CardContent className="p-4">
                <div className="mb-2">
                  <Badge variant="secondary" className="text-xs">{product.categories?.name || 'General'}</Badge>
                </div>
                
                <h3 className="font-semibold text-sm mb-2 line-clamp-2 leading-tight">
                  {product.title}
                </h3>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold text-primary">{product.price.toLocaleString()} DA</span>
                  {product.original_price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {product.original_price.toLocaleString()} DA
                    </span>
                  )}
                </div>

                {/* Seller info */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium">{product.profiles?.full_name || 'Seller'}</span>
                  <div className="w-3 h-3 bg-vendfy-blue rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                </div>

                {/* Rating and location */}
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span>{product.profiles?.rating || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{product.location || 'Algeria'}</span>
                  </div>
                </div>

                {/* Buy button */}
                <Button 
                  className="w-full bg-primary hover:bg-primary/90" 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product);
                  }}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  أضف للسلة | Add to Cart
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;