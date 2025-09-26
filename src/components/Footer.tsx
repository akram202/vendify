import { Facebook, Twitter, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <h3 className="text-xl font-bold">Vendfy</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              السوق الجزائري الأول للتجارة الإلكترونية
              <br />
              Algeria's premier e-commerce marketplace
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-white">روابط سريعة | Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">من نحن | About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الشروط | Terms</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الخصوصية | Privacy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">اتصل بنا | Contact</a></li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h4 className="font-semibold mb-4 text-white">للبائعين | For Sellers</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">ابدأ البيع | Start Selling</a></li>
              <li><a href="#" className="hover:text-white transition-colors">دليل البائع | Seller Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الرسوم | Fees</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الدعم | Support</a></li>
            </ul>
          </div>

          {/* Follow Us */}
          <div>
            <h4 className="font-semibold mb-4 text-white">تابعنا | Follow Us</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>© 2024 Vendfy. جميع الحقوق محفوظة | All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;