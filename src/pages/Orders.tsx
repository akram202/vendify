import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Check, 
  X, 
  MessageCircle, 
  Package, 
  Calendar,
  User,
  MapPin,
  Phone,
  Mail
} from "lucide-react";
import { format } from "date-fns";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SlidingAds from "@/components/SlidingAds";
import { useNavigate } from "react-router-dom";

interface Order {
  id: string;
  buyer_id: string;
  seller_id: string;
  product_id: string;
  total_amount: number;
  status: string;
  shipping_address: string;
  notes?: string;
  full_name?: string;
  phone?: string;
  email?: string;
  created_at: string;
  products: {
    title: string;
    images: string[];
  };
  buyer_profile?: {
    full_name: string;
    avatar_url?: string;
  };
  seller_profile?: {
    full_name: string;
    avatar_url?: string;
  };
}

const Orders = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [buyerOrders, setBuyerOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return; // Wait for auth to load
    
    if (!user) {
      navigate("/auth");
      return;
    }
    
    fetchOrders();
  }, [user, authLoading]);

  const fetchOrders = async () => {
    if (!user) return;

    try {
      // Fetch orders where user is buyer
      const { data: buyerData, error: buyerError } = await supabase
        .from("orders")
        .select(`
          *,
          products (title, images),
          seller_profile:profiles!orders_seller_id_fkey (full_name, avatar_url)
        `)
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });

      if (buyerError) throw buyerError;

      // Fetch orders where user is seller
      const { data: sellerData, error: sellerError } = await supabase
        .from("orders")
        .select(`
          id,
          buyer_id,
          seller_id,
          product_id,
          total_amount,
          status,
          shipping_address,
          notes,
          full_name,
          phone,
          email,
          created_at,
          products (title, images),
          buyer_profile:profiles!orders_buyer_id_fkey (full_name, avatar_url)
        `)
        .eq("seller_id", user.id)
        .order("created_at", { ascending: false });

      if (sellerError) throw sellerError;

      setBuyerOrders(buyerData || []);
      setSellerOrders(sellerData || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled") => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);

      if (error) throw error;

      toast({
        title: "Order Updated",
        description: `Order has been ${status}`,
      });

      fetchOrders(); // Refresh orders
    } catch (error) {
      console.error("Error updating order:", error);
      toast({
        title: "Error",
        description: "Failed to update order",
        variant: "destructive"
      });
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

  const handleContactUser = (userId: string, orderId: string) => {
    navigate(`/messages?receiver=${userId}&order=${orderId}`);
  };

  const OrderCard = ({ order, isSeller = false }: { order: Order; isSeller?: boolean }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex gap-4">
            <img 
              src={order.products?.images?.[0] || "/placeholder.svg"}
              alt={order.products?.title}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div>
              <CardTitle className="text-lg">{order.products?.title}</CardTitle>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {format(new Date(order.created_at), "MMM dd, yyyy")}
              </p>
              <p className="text-lg font-bold text-primary">${order.total_amount}</p>
            </div>
          </div>
          <Badge className={`${getStatusColor(order.status)} text-white`}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          {/* Customer/Seller Info */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="font-medium">
              {isSeller ? "Customer: " : "Seller: "}
              {isSeller ? order.buyer_profile?.full_name : order.seller_profile?.full_name}
            </span>
          </div>

          {/* Contact Information (for sellers) */}
          {isSeller && (
            <div className="bg-muted p-3 rounded-lg space-y-2">
              <h4 className="font-medium">Customer Details:</h4>
              {order.full_name && (
                <p className="text-sm flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {order.full_name}
                </p>
              )}
              {order.email && (
                <p className="text-sm flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {order.email}
                </p>
              )}
              {order.phone && (
                <p className="text-sm flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {order.phone}
                </p>
              )}
            </div>
          )}

          {/* Shipping Address */}
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 mt-1" />
            <div>
              <span className="font-medium">Shipping Address:</span>
              <p className="text-sm text-muted-foreground">{order.shipping_address}</p>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div>
              <span className="font-medium">Special Instructions:</span>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleContactUser(
                isSeller ? order.buyer_id : order.seller_id, 
                order.id
              )}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Message {isSeller ? "Customer" : "Seller"}
            </Button>

            {/* Seller Actions */}
            {isSeller && order.status === "pending" && (
              <>
                <Button
                  size="sm"
                  onClick={() => updateOrderStatus(order.id, "confirmed")}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Accept
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => updateOrderStatus(order.id, "cancelled")}
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject
                </Button>
              </>
            )}

            {/* Shipping Action */}
            {isSeller && order.status === "confirmed" && (
              <Button
                size="sm"
                onClick={() => updateOrderStatus(order.id, "shipped")}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Package className="h-4 w-4 mr-2" />
                Mark as Shipped
              </Button>
            )}

            {/* Delivery Confirmation */}
            {!isSeller && order.status === "shipped" && (
              <Button
                size="sm"
                onClick={() => updateOrderStatus(order.id, "delivered")}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Check className="h-4 w-4 mr-2" />
                Confirm Delivery
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading orders...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">My Orders</h1>

        <Tabs defaultValue="purchases" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="purchases">
              My Purchases ({buyerOrders.length})
            </TabsTrigger>
            <TabsTrigger value="sales">
              My Sales ({sellerOrders.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="purchases" className="mt-6">
            {buyerOrders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No purchases yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start shopping to see your orders here
                  </p>
                  <Button onClick={() => navigate("/")}>
                    Browse Products
                  </Button>
                </CardContent>
              </Card>
            ) : (
              buyerOrders.map(order => (
                <OrderCard key={order.id} order={order} isSeller={false} />
              ))
            )}
          </TabsContent>
          
          <TabsContent value="sales" className="mt-6">
            {sellerOrders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No sales yet</h3>
                  <p className="text-muted-foreground mb-4">
                    List products to start receiving orders
                  </p>
                  <Button onClick={() => navigate("/sell")}>
                    Sell Products
                  </Button>
                </CardContent>
              </Card>
            ) : (
              sellerOrders.map(order => (
                <OrderCard key={order.id} order={order} isSeller={true} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default Orders;