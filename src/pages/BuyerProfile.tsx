
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  Heart,
  ShoppingBag,
  Calendar,
  LayoutDashboard,
  MessageCircle
} from "lucide-react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SlidingAds from "@/components/SlidingAds";

interface Purchase {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  products: {
    title: string;
    images: string[];
  };
  seller_profile?: {
    full_name: string;
  };
}

interface BuyerStats {
  total_purchases: number;
  total_spent: number;
  favorite_products: number;
}

const BuyerProfile = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [stats, setStats] = useState<BuyerStats>({
    total_purchases: 0,
    total_spent: 0,
    favorite_products: 0
  });
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return; // Wait for auth to load
    
    if (!user) {
      navigate("/auth");
      return;
    }
    
    fetchBuyerData();
  }, [user, authLoading]);

  const fetchBuyerData = async () => {
    if (!user) return;

    try {
      // Fetch buyer profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Fetch buyer purchases
      const { data: purchasesData, error: purchasesError } = await supabase
        .from("orders")
        .select(`
          *,
          products (title, images),
          seller_profile:profiles!orders_seller_id_fkey (full_name)
        `)
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });

      if (purchasesError) throw purchasesError;
      setPurchases(purchasesData || []);

      // Fetch favorites count
      const { data: favoritesData, error: favoritesError } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id);

      if (favoritesError) throw favoritesError;

      // Calculate stats
      const totalPurchases = purchasesData?.length || 0;
      const totalSpent = purchasesData?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;
      const favoriteProducts = favoritesData?.length || 0;

      setStats({
        total_purchases: totalPurchases,
        total_spent: totalSpent,
        favorite_products: favoriteProducts
      });

    } catch (error) {
      console.error("Error fetching buyer data:", error);
      toast({
        title: "Error",
        description: "Failed to load buyer data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500";
      case "confirmed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      case "shipped": return "bg-blue-500";
      case "delivered": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading profile...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profile Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{profile?.full_name}</h1>
              <p className="text-muted-foreground">Buyer Profile</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                {profile?.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {profile.email}
                  </div>
                )}
                {profile?.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {profile.phone}
                  </div>
                )}
                {profile?.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Button 
              onClick={() => navigate("/dashboard")}
              className="w-full flex items-center gap-2"
              variant="outline"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Button>
            <Button 
              onClick={() => navigate("/orders")}
              className="w-full flex items-center gap-2"
              variant="outline"
            >
              <Package className="w-4 h-4" />
              My Orders
            </Button>
            <Button 
              onClick={() => navigate("/messages")}
              className="w-full flex items-center gap-2"
              variant="outline"
            >
              <MessageCircle className="w-4 h-4" />
              Messages
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{stats.total_purchases}</p>
                <p className="text-sm text-muted-foreground">Total Purchases</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Package className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">${stats.total_spent.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">Total Spent</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Heart className="w-8 h-8 mx-auto mb-2 text-red-500" />
                <p className="text-2xl font-bold">{stats.favorite_products}</p>
                <p className="text-sm text-muted-foreground">Favorite Products</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Purchase History */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Purchase History</h2>

          {purchases.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No purchases yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start shopping to see your purchase history here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <Card key={purchase.id}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <img 
                        src={purchase.products?.images?.[0] || "/placeholder.svg"}
                        alt={purchase.products?.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-lg">{purchase.products?.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              Seller: {purchase.seller_profile?.full_name}
                            </p>
                          </div>
                          <Badge className={`${getStatusColor(purchase.status)} text-white`}>
                            {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <p className="text-lg font-bold text-primary">${purchase.total_amount}</p>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              {format(new Date(purchase.created_at), "MMM dd, yyyy")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BuyerProfile;
