import { Button } from '@/components/ui/button';

const CallToAction = () => {
  return (
    <section className="py-20 bg-primary text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-4xl font-bold mb-4">
          هل أنت مستعد لبدء البيع؟
          <br />
          Ready to Start Selling?
        </h2>
        <p className="text-xl mb-8 text-primary-foreground/90 max-w-2xl mx-auto">
          انضم إلى آلاف البائعين الناجحين في السوق الجزائري الأول
          <br />
          Join thousands of successful sellers in Algeria's premier marketplace
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button 
            size="lg" 
            className="bg-vendfy-orange hover:bg-vendfy-orange/90 text-white font-semibold px-8 py-3"
          >
            ابدأ البيع مجاناً | Start Selling for Free
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-white text-white hover:bg-white hover:text-primary font-semibold px-8 py-3"
          >
            تعلم المزيد | Learn More
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;