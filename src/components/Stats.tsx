import { TrendingUp, Shield, Star, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const stats = [
  {
    id: 1,
    value: '50K+',
    label: 'منتجات نشطة',
    sublabel: 'Active Products',
    icon: TrendingUp,
    color: 'bg-green-100 text-green-600',
  },
  {
    id: 2,
    value: '1000+',
    label: 'بائعين موثوقين',
    sublabel: 'Verified Sellers',
    icon: Shield,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 3,
    value: '4.8★',
    label: 'متوسط التقييم',
    sublabel: 'Average Rating',
    icon: Star,
    color: 'bg-yellow-100 text-yellow-600',
  },
  {
    id: 4,
    value: '48',
    label: 'ولايات مغطاة',
    sublabel: 'Covered Wilayas',
    icon: Zap,
    color: 'bg-green-100 text-green-600',
  },
];

const Stats = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const IconComponent = stat.icon;
            return (
              <Card key={stat.id} className="text-center bg-white border-0 hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className={`w-16 h-16 ${stat.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="w-8 h-8" />
                  </div>
                  <div className="text-3xl font-bold mb-2">{stat.value}</div>
                  <div className="text-sm font-medium text-foreground">{stat.label}</div>
                  <div className="text-xs text-muted-foreground">{stat.sublabel}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Stats;