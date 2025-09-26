import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/Header';
import Categories from '@/components/Categories';
import FeaturedProducts from '@/components/FeaturedProducts';
import Stats from '@/components/Stats';
import CallToAction from '@/components/CallToAction';
import Footer from '@/components/Footer';
import SlidingAds from '@/components/SlidingAds';
import { Button } from '@/components/ui/button';
import heroImage from '@/assets/hero-showcase.jpg';

// Force cache refresh

const Index = () => {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-xl">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        {/* Sliding Ads */}
        <SlidingAds />
        
        {/* Hero Section */}
        <section className="relative bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-right">
                <h1 className="text-5xl font-bold mb-6 text-gray-900 leading-tight">
                  Souk DZ<br />
                  <span className="text-4xl">Your Local<br />Marketplace</span>
                </h1>
                <p className="text-xl text-gray-600 mb-4">
                  اكتشف أفضل المنتجات المحلية والعالمية في السوق الجزائري الأول
                </p>
                <p className="text-lg text-gray-500 mb-8">
                  Discover the best local and international products in Algeria's premier marketplace
                </p>
                
                <div className="flex gap-4 justify-end">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8">
                    تسوق الآن | Shop Now
                  </Button>
                  <Button size="lg" variant="outline" className="px-8">
                    ابدأ البيع | Start Selling
                  </Button>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute top-4 right-4 bg-white rounded-lg p-2 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-primary rounded-full"></div>
                    <span className="text-sm font-medium">Verified</span>
                  </div>
                  <p className="text-xs text-gray-600">100% Safe</p>
                </div>
                <img
                  src={heroImage}
                  alt="Marketplace showcase"
                  className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                />
                <div className="absolute bottom-4 right-4 bg-white rounded-lg p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">★</span>
                    </div>
                    <span className="text-sm font-bold">Top Rated</span>
                  </div>
                  <p className="text-xs text-gray-600">5★ Sellers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-16">
            <div className="container mx-auto px-4">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">✓</span>
                    </div>
                    <div>
                      <p className="font-bold text-xl">Verified Sellers</p>
                      <p className="text-gray-600">1000+ Active</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold">🚚</span>
                    </div>
                    <div>
                      <p className="font-bold text-xl">Fast Delivery</p>
                      <p className="text-gray-600">All 48 Wilayas</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                      <span className="text-yellow-600 font-bold">★</span>
                    </div>
                    <div>
                      <p className="font-bold text-xl">4.8 Rating</p>
                      <p className="text-gray-600">50K+ Reviews</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Categories />
        <FeaturedProducts />
        <Stats />
        <CallToAction />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onSignOut={signOut} />
      <SlidingAds />
      <Categories />
      <FeaturedProducts />
      <Stats />
      <CallToAction />
      <Footer />
    </div>
  );
};

export default Index;
