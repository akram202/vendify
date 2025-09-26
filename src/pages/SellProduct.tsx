import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import SlidingAds from '@/components/SlidingAds';
import { useQuery } from '@tanstack/react-query';
import { Upload, X, Image, Video, Plus, Eye } from 'lucide-react';

interface MediaFile {
  id: string;
  file: File;
  url: string;
  type: 'image' | 'video';
  preview: string;
}

const SellProduct = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [previewMedia, setPreviewMedia] = useState<MediaFile | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    original_price: '',
    condition: '',
    brand: '',
    location: '',
    category_id: '',
  });

  // Fetch categories for the dropdown
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data;
    }
  });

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
    navigate('/auth');
    return null;
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      const isValidSize = file.size <= 50 * 1024 * 1024; // 50MB limit
      
      if (!isImage && !isVideo) {
        toast({
          title: "خطأ في نوع الملف",
          description: "يرجى اختيار صور أو فيديوهات فقط",
          variant: "destructive",
        });
        return false;
      }
      
      if (!isValidSize) {
        toast({
          title: "حجم الملف كبير جداً",
          description: "يجب أن يكون حجم الملف أقل من 50 ميجابايت",
          variant: "destructive",
        });
        return false;
      }
      
      return true;
    });

    const newMediaFiles: MediaFile[] = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('image/') ? 'image' : 'video',
      preview: URL.createObjectURL(file)
    }));

    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };

  const removeMedia = (id: string) => {
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const uploadMediaFiles = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (const mediaFile of mediaFiles) {
      try {
        const fileExt = mediaFile.file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        
        const { data, error } = await supabase.storage
          .from('product-media')
          .upload(fileName, mediaFile.file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('product-media')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      } catch (error) {
        console.error('Error uploading file:', error);
        toast({
          title: "خطأ في رفع الملف",
          description: `فشل في رفع ${mediaFile.file.name}`,
          variant: "destructive",
        });
      }
    }
    
    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mediaFiles.length === 0) {
      toast({
        title: "صور مطلوبة",
        description: "يرجى إضافة صورة واحدة على الأقل للمنتج",
        variant: "destructive",
      });
      return;
    }
    
    setSubmitting(true);

    try {
      // Upload media files first
      const mediaUrls = await uploadMediaFiles();
      
      if (mediaUrls.length === 0) {
        throw new Error('فشل في رفع الملفات');
      }

      const { error } = await supabase
        .from('products')
        .insert({
          title: formData.title,
          description: formData.description,
          price: parseFloat(formData.price),
          original_price: formData.original_price ? parseFloat(formData.original_price) : null,
          condition: formData.condition,
          brand: formData.brand || null,
          location: formData.location || null,
          category_id: formData.category_id || null,
          seller_id: user.id,
          images: mediaUrls
        });

      if (error) throw error;

      toast({
        title: "نجح!",
        description: "تم إضافة منتجك بنجاح",
      });

      navigate('/');
    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إضافة المنتج",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onSignOut={signOut} />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-right">إضافة منتج جديد</CardTitle>
              <CardDescription className="text-right">
                اضف منتجك للبيع في السوق الجزائري
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Media Upload Section */}
                <div className="space-y-4">
                  <Label className="text-right block text-lg font-semibold">
                    صور وفيديوهات المنتج *
                  </Label>
                  
                  {/* Upload Area */}
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive 
                        ? 'border-primary bg-primary/5' 
                        : 'border-gray-300 hover:border-primary'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                          <Image className="w-6 h-6 text-primary" />
                        </div>
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                          <Video className="w-6 h-6 text-primary" />
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-lg font-medium mb-2">
                          اسحب وأفلت الصور والفيديوهات هنا
                        </p>
                        <p className="text-sm text-muted-foreground mb-4">
                          أو انقر لاختيار الملفات (حد أقصى 50 ميجابايت لكل ملف)
                        </p>
                        <Button type="button" variant="outline" asChild>
                          <label className="cursor-pointer">
                            <Upload className="w-4 h-4 mr-2" />
                            اختر الملفات
                            <input
                              type="file"
                              multiple
                              accept="image/*,video/*"
                              onChange={handleFileInput}
                              className="hidden"
                            />
                          </label>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Media Preview Grid */}
                  {mediaFiles.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {mediaFiles.map((media) => (
                        <div key={media.id} className="relative group">
                          <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                            {media.type === 'image' ? (
                              <img
                                src={media.preview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="relative w-full h-full">
                                <video
                                  src={media.preview}
                                  className="w-full h-full object-cover"
                                  muted
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                  <Video className="w-8 h-8 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {/* Media Type Badge */}
                          <Badge 
                            className="absolute top-2 left-2 text-xs"
                            variant={media.type === 'image' ? 'default' : 'secondary'}
                          >
                            {media.type === 'image' ? 'صورة' : 'فيديو'}
                          </Badge>
                          
                          {/* Action Buttons */}
                          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              className="w-8 h-8 p-0"
                              onClick={() => setPreviewMedia(media)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="w-8 h-8 p-0"
                              onClick={() => removeMedia(media.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      {/* Add More Button */}
                      <div className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:border-primary transition-colors">
                        <label className="cursor-pointer flex flex-col items-center gap-2 p-4">
                          <Plus className="w-8 h-8 text-gray-400" />
                          <span className="text-sm text-gray-500">إضافة المزيد</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*,video/*"
                            onChange={handleFileInput}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-right block">عنوان المنتج *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="مثال: iPhone 14 Pro Max"
                    className="text-right"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-right block">وصف المنتج *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="وصف مفصل للمنتج..."
                    className="text-right min-h-[120px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-right block">السعر (دج) *</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      placeholder="50000"
                      className="text-right"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="original_price" className="text-right block">السعر الأصلي (دج)</Label>
                    <Input
                      id="original_price"
                      type="number"
                      value={formData.original_price}
                      onChange={(e) => handleInputChange('original_price', e.target.value)}
                      placeholder="60000"
                      className="text-right"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="condition" className="text-right block">حالة المنتج *</Label>
                  <Select value={formData.condition} onValueChange={(value) => handleInputChange('condition', value)}>
                    <SelectTrigger className="text-right">
                      <SelectValue placeholder="اختر حالة المنتج" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">جديد</SelectItem>
                      <SelectItem value="like-new">كالجديد</SelectItem>
                      <SelectItem value="good">جيد</SelectItem>
                      <SelectItem value="fair">مقبول</SelectItem>
                      <SelectItem value="poor">سيء</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-right block">التصنيف</Label>
                  <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
                    <SelectTrigger className="text-right">
                      <SelectValue placeholder="اختر التصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="brand" className="text-right block">الماركة</Label>
                    <Input
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => handleInputChange('brand', e.target.value)}
                      placeholder="Apple"
                      className="text-right"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-right block">المكان</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="الجزائر العاصمة"
                      className="text-right"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => navigate('/')}
                    className="flex-1"
                  >
                    إلغاء
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={submitting || mediaFiles.length === 0}
                    className="flex-1"
                  >
                    {submitting ? 'جاري الإضافة...' : 'إضافة المنتج'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Media Preview Modal */}
      {previewMedia && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewMedia(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <Button
              variant="secondary"
              size="sm"
              className="absolute top-4 right-4 z-10"
              onClick={() => setPreviewMedia(null)}
            >
              <X className="w-4 h-4" />
            </Button>
            
            {previewMedia.type === 'image' ? (
              <img
                src={previewMedia.preview}
                alt="Preview"
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            ) : (
              <video
                src={previewMedia.preview}
                controls
                className="max-w-full max-h-full rounded-lg"
                autoPlay
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SellProduct;