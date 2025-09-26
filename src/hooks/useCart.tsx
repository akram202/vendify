import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

interface CartItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  sellerId: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user } = useAuth();

  // Load cart from localStorage on mount
  useEffect(() => {
    if (user) {
      const savedCart = localStorage.getItem(`cart_${user.id}`);
      if (savedCart) {
        try {
          setItems(JSON.parse(savedCart));
        } catch (error) {
          console.error('Error loading cart from localStorage:', error);
        }
      }
    }
  }, [user]);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    if (user && items.length >= 0) {
      localStorage.setItem(`cart_${user.id}`, JSON.stringify(items));
    }
  }, [items, user]);

  const addToCart = (product: any) => {
    if (!user) {
      toast({
        title: "مطلوب تسجيل الدخول | Authentication Required",
        description: "يرجى تسجيل الدخول لإضافة المنتجات للسلة | Please login to add items to cart",
        variant: "destructive",
      });
      return;
    }

    if (product.seller_id === user.id) {
      toast({
        title: "لا يمكن إضافة منتجك | Cannot Add Own Product",
        description: "لا يمكنك إضافة منتجك الخاص للسلة | You cannot add your own product to cart",
        variant: "destructive",
      });
      return;
    }

    const existingItem = items.find(item => item.productId === product.id);
    
    if (existingItem) {
      setItems(items.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
      toast({
        title: "تم تحديث الكمية | Quantity Updated",
        description: "تم زيادة كمية المنتج في السلة | Product quantity increased in cart",
      });
    } else {
      const newItem: CartItem = {
        id: `${product.id}_${Date.now()}`,
        productId: product.id,
        title: product.title,
        price: product.price,
        image: product.images?.[0] || '/placeholder.svg',
        seller: product.profiles?.full_name || 'Unknown Seller',
        sellerId: product.seller_id,
        quantity: 1,
      };
      
      setItems([...items, newItem]);
      toast({
        title: "تم الإضافة للسلة | Added to Cart",
        description: "تم إضافة المنتج لسلتك بنجاح | Product added to your cart successfully",
      });
    }
  };

  const removeFromCart = (productId: string) => {
    setItems(items.filter(item => item.productId !== productId));
    toast({
      title: "تم الحذف من السلة | Removed from Cart",
      description: "تم حذف المنتج من سلتك | Product removed from your cart",
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems(items.map(item => 
      item.productId === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setItems([]);
    if (user) {
      localStorage.removeItem(`cart_${user.id}`);
    }
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getTotalPrice,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};