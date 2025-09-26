import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Ad {
  id: string;
  title: string;
  image: string;
  link: string;
  description: string;
}

const mockAds: Ad[] = [
  {
    id: '1',
    title: 'خصم 50% على الإلكترونيات',
    image: 'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=800',
    link: '/category/electronics',
    description: 'احصل على أفضل العروض على الأجهزة الإلكترونية'
  },
  {
    id: '2',
    title: 'مجموعة الأزياء الجديدة',
    image: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=800',
    link: '/category/fashion',
    description: 'اكتشف أحدث صيحات الموضة'
  },
  {
    id: '3',
    title: 'أدوات منزلية بأسعار مميزة',
    image: 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=800',
    link: '/category/home',
    description: 'جدد منزلك بأفضل الأسعار'
  }
];

interface SlidingAdsProps {
  className?: string;
  autoSlide?: boolean;
  slideInterval?: number;
}

const SlidingAds = ({ className = '', autoSlide = true, slideInterval = 5000 }: SlidingAdsProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!autoSlide || !isVisible) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockAds.length);
    }, slideInterval);

    return () => clearInterval(interval);
  }, [autoSlide, slideInterval, isVisible]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % mockAds.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + mockAds.length) % mockAds.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  if (!isVisible) return null;

  return (
    <div className={`relative bg-gradient-to-r from-primary/10 to-primary/5 ${className}`}>
      <div className="container mx-auto px-4 py-4">
        <div className="relative overflow-hidden rounded-lg">
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 z-10 bg-white/80 hover:bg-white"
            onClick={() => setIsVisible(false)}
          >
            <X className="w-4 h-4" />
          </Button>

          <div className="relative h-32 md:h-40">
            {mockAds.map((ad, index) => (
              <div
                key={ad.id}
                className={`absolute inset-0 transition-transform duration-500 ease-in-out ${
                  index === currentIndex ? 'translate-x-0' : 
                  index < currentIndex ? '-translate-x-full' : 'translate-x-full'
                }`}
              >
                <Card 
                  className="h-full cursor-pointer border-0 bg-white/90 backdrop-blur-sm hover:bg-white transition-colors"
                  onClick={() => window.location.href = ad.link}
                >
                  <CardContent className="p-0 h-full">
                    <div className="flex h-full">
                      <div className="flex-1 p-4 md:p-6 flex flex-col justify-center">
                        <h3 className="text-lg md:text-xl font-bold mb-2 text-primary">
                          {ad.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {ad.description}
                        </p>
                        <Button size="sm" className="mt-3 w-fit">
                          تسوق الآن | Shop Now
                        </Button>
                      </div>
                      <div className="w-32 md:w-48 relative">
                        <img
                          src={ad.image}
                          alt={ad.title}
                          className="w-full h-full object-cover rounded-r-lg"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-12 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
            onClick={nextSlide}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>

          {/* Dots Indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
            {mockAds.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-primary' : 'bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlidingAds;