import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Heart, 
  Eye, 
  MapPin, 
  Star,
  Filter,
  SortAsc,
  ShoppingCart
} from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SlidingAds from "@/components/SlidingAds";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  original_price?: number;
  condition: string;
  brand?: string;
  location?: string;
  images: string[];
  views: number;
  created_at: string;
  profiles: {
    full_name: string;
    rating: number;
  };
  categories?: {
    name: string;
  };
}

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const { addToCart } = useCart();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");

  // Get search query from URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("q") || "";
    setSearchQuery(query);
    if (query) {
      searchProducts(query);
    }
  }, [location.search]);

  const searchProducts = async (query: string, filters?: any) => {
    setLoading(true);
    try {
      let supabaseQuery = supabase
        .from("products")
        .select(`
          *,
          profiles:seller_id (full_name, rating),
          categories:category_id (name)
        `)
        .eq("status", "active");

      // Add search filters
      if (query) {
        supabaseQuery = supabaseQuery.or(
          `title.ilike.%${query}%,description.ilike.%${query}%,brand.ilike.%${query}%`
        );
      }

      // Add price filters
      if (filters?.minPrice) {
        supabaseQuery = supabaseQuery.gte("price", parseInt(filters.minPrice));
      }
      if (filters?.maxPrice) {
        supabaseQuery = supabaseQuery.lte("price", parseInt(filters.maxPrice));
      }

      // Add condition filter
      if (filters?.condition) {
        supabaseQuery = supabaseQuery.eq("condition", filters.condition);
      }

      // Add sorting
      switch (filters?.sortBy || sortBy) {
        case "price_low":
          supabaseQuery = supabaseQuery.order("price", { ascending: true });
          break;
        case "price_high":
          supabaseQuery = supabaseQuery.order("price", { ascending: false });
          break;
        case "popular":
          supabaseQuery = supabaseQuery.order("views", { ascending: false });
          break;
        default:
          supabaseQuery = supabaseQuery.order("created_at", { ascending: false });
      }

      const { data, error } = await supabaseQuery;

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error searching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleFilterApply = () => {
    const filters = {
      sortBy,
      minPrice,
      maxPrice,
      condition: selectedCondition
    };
    searchProducts(searchQuery, filters);
  };

  const getDiscountPercentage = (price: number, originalPrice?: number) => {
    if (!originalPrice || originalPrice <= price) return null;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="البحث عن منتجات... Search for products..."
                className="pl-10 pr-4"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center gap-4 mb-4">
              <Filter className="w-5 h-5" />
              <span className="font-medium">Filters</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Sort By</label>
                <select 
                  className="w-full p-2 border rounded-md"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Min Price</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Max Price</label>
                <Input
                  type="number"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Condition</label>
                <select 
                  className="w-full p-2 border rounded-md"
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                >
                  <option value="">Any Condition</option>
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
            </div>

            <Button onClick={handleFilterApply} className="mt-4">
              Apply Filters
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">
            Search Results {searchQuery && `for "${searchQuery}"`}
          </h2>
          <p className="text-muted-foreground">
            {loading ? "Searching..." : `Found ${products.length} products`}
          </p>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="w-full h-48 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-medium mb-2">No products found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button onClick={() => navigate("/")}>Browse All Products</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const discount = getDiscountPercentage(product.price, product.original_price);
              
              return (
                <Card 
                  key={product.id} 
                  className="group hover:shadow-lg transition-shadow cursor-pointer relative"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="relative">
                    <img 
                      src={product.images?.[0] || "/placeholder.svg"}
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      <Badge variant="secondary" className="text-xs">
                        {product.condition}
                      </Badge>
                      {discount && (
                        <Badge className="bg-red-500 text-white text-xs">
                          -{discount}%
                        </Badge>
                      )}
                    </div>

                    {/* Favorite Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/80 hover:bg-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (user) {
                          toggleFavorite(product.id);
                        } else {
                          navigate("/auth");
                        }
                      }}
                    >
                      <Heart 
                        className={`h-4 w-4 ${
                          isFavorite(product.id) 
                            ? "fill-red-500 text-red-500" 
                            : "text-gray-600"
                        }`} 
                      />
                    </Button>
                  </div>
                  <div className="h-8 bg-muted rounded mt-2"></div>

                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                      {product.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold text-primary">
                        ${product.price}
                      </span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-sm text-gray-500 line-through">
                          ${product.original_price}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{product.profiles?.rating?.toFixed(1) || "0.0"}</span>
                      </div>
                      <span>•</span>
                      <span>{product.profiles?.full_name}</span>
                    </div>

                    {product.location && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                        <MapPin className="h-3 w-3" />
                        <span>{product.location}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                      <Eye className="h-3 w-3" />
                      <span>{product.views} views</span>
                    </div>

                    <Button className="w-full" size="sm">
                      View Details
                    </Button>
                    <Button 
                      className="w-full mt-2" 
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SearchResults;