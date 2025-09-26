import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Smartphone, 
  Car, 
  Home, 
  Shirt, 
  Gamepad2, 
  Book, 
  Dumbbell, 
  Baby,
  Grid3X3
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

const iconMap: { [key: string]: any } = {
  'smartphone': Smartphone,
  'car': Car,
  'home': Home,
  'shirt': Shirt,
  'gamepad': Gamepad2,
  'book': Book,
  'dumbbell': Dumbbell,
  'baby': Baby,
  'grid': Grid3X3,
};

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Set fallback categories if database fails
      setCategories([
        { id: '1', name: 'إلكترونيات | Electronics', icon: 'smartphone' },
        { id: '2', name: 'سيارات | Vehicles', icon: 'car' },
        { id: '3', name: 'منزل وحديقة | Home & Garden', icon: 'home' },
        { id: '4', name: 'أزياء | Fashion', icon: 'shirt' },
        { id: '5', name: 'ألعاب | Gaming', icon: 'gamepad' },
        { id: '6', name: 'كتب | Books', icon: 'book' },
        { id: '7', name: 'رياضة | Sports', icon: 'dumbbell' },
        { id: '8', name: 'أطفال | Kids', icon: 'baby' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">التصنيفات | Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-8">التصنيفات | Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((category) => {
            const IconComponent = iconMap[category.icon || 'grid'] || Grid3X3;
            
            return (
              <Card 
                key={category.id}
                className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 bg-gray-50 hover:bg-white"
                onClick={() => navigate(`/category/${category.id}`)}
              >
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-medium text-sm leading-tight">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {category.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Categories;