import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Send, ArrowLeft, User, MessageCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SlidingAds from '@/components/SlidingAds';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id: string;
  product_id?: string;
  created_at: string;
  is_read: boolean;
  sender_profile?: {
    full_name: string;
    avatar_url?: string;
  };
  receiver_profile?: {
    full_name: string;
    avatar_url?: string;
  };
  product?: {
    title: string;
    images: string[];
  };
}

interface Conversation {
  other_user: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
  last_message: {
    content: string;
    created_at: string;
    is_read: boolean;
    sender_id: string;
  };
  product?: {
    id: string;
    title: string;
    images: string[];
  };
  unread_count: number;
}

const Messages = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, signOut } = useAuth();
  const { toast } = useToast();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const receiverId = searchParams.get('receiver');
  const productId = searchParams.get('product');
  const orderId = searchParams.get('order');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    
    if (user) {
      fetchConversations();
      
      // If coming from product page or orders page, start conversation
      if (receiverId && (productId || orderId)) {
        setSelectedConversation(receiverId);
        fetchMessages(receiverId);
      }
    }
  }, [user, authLoading, receiverId, productId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    if (!user) return;
    
    try {
      // Get all messages involving the current user
      const { data: messagesData, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender_profile:profiles!messages_sender_id_fkey(full_name, avatar_url),
          receiver_profile:profiles!messages_receiver_id_fkey(full_name, avatar_url),
          product:products(id, title, images)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group by conversation partner
      const conversationMap = new Map<string, Conversation>();
      
      messagesData?.forEach((message) => {
        const otherUserId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const otherUserProfile = message.sender_id === user.id ? message.receiver_profile : message.sender_profile;
        
        if (!conversationMap.has(otherUserId)) {
          conversationMap.set(otherUserId, {
            other_user: {
              id: otherUserId,
              full_name: otherUserProfile?.full_name || 'مستخدم',
              avatar_url: otherUserProfile?.avatar_url
            },
            last_message: {
              content: message.content,
              created_at: message.created_at,
              is_read: message.is_read,
              sender_id: message.sender_id
            },
            product: message.product ? {
              id: message.product.id,
              title: message.product.title,
              images: message.product.images
            } : undefined,
            unread_count: 0
          });
        }
      });

      // Count unread messages for each conversation
      for (const [otherUserId, conversation] of conversationMap) {
        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('sender_id', otherUserId)
          .eq('receiver_id', user.id)
          .eq('is_read', false);
        
        conversation.unread_count = count || 0;
      }

      setConversations(Array.from(conversationMap.values()));
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تحميل المحادثات",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: string) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender_profile:profiles!messages_sender_id_fkey(full_name, avatar_url),
          receiver_profile:profiles!messages_receiver_id_fkey(full_name, avatar_url),
          product:products(title, images)
        `)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      setMessages(data || []);
      
      // Mark messages as read
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('sender_id', otherUserId)
        .eq('receiver_id', user.id)
        .eq('is_read', false);
        
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!user || !selectedConversation || !newMessage.trim()) return;
    
    setSending(true);
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: selectedConversation,
          content: newMessage.trim(),
          product_id: productId || null
        });

      if (error) throw error;
      
      setNewMessage('');
      fetchMessages(selectedConversation);
      fetchConversations();
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إرسال الرسالة",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-xl">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onSignOut={signOut} />
      <SlidingAds />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 ml-2" />
            رجوع
          </Button>
          <h1 className="text-2xl font-bold">الرسائل</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <Card className="lg:col-span-1 h-[700px]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">المحادثات</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[620px]">
                {conversations.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>لا توجد محادثات</p>
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <div
                      key={conversation.other_user.id}
                      onClick={() => {
                        setSelectedConversation(conversation.other_user.id);
                        fetchMessages(conversation.other_user.id);
                      }}
                      className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
                        selectedConversation === conversation.other_user.id ? 'bg-muted border-l-4 border-l-primary' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={conversation.other_user.avatar_url} />
                          <AvatarFallback className="bg-primary/10 text-primary font-medium">
                            {conversation.other_user.full_name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-semibold truncate text-sm">
                              {conversation.other_user.full_name}
                            </h4>
                            {conversation.unread_count > 0 && (
                              <span className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                                {conversation.unread_count}
                              </span>
                            )}
                          </div>
                          {conversation.product && (
                            <div className="flex items-center gap-1 mb-2">
                              <ShoppingCart className="w-3 h-3 text-muted-foreground" />
                              <p className="text-xs text-muted-foreground truncate">
                                {conversation.product.title}
                              </p>
                            </div>
                          )}
                          <p className="text-sm text-muted-foreground truncate mb-1">
                            {conversation.last_message.sender_id === user?.id ? 'أنت: ' : ''}
                            {conversation.last_message.content}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(conversation.last_message.created_at).toLocaleDateString('ar-DZ', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2 h-[700px]">
            {selectedConversation ? (
              <>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conversations.find(c => c.other_user.id === selectedConversation)?.other_user.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {conversations.find(c => c.other_user.id === selectedConversation)?.other_user.full_name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-base font-semibold">
                        {conversations.find(c => c.other_user.id === selectedConversation)?.other_user.full_name}
                      </p>
                      {conversations.find(c => c.other_user.id === selectedConversation)?.product && (
                        <p className="text-xs text-muted-foreground font-normal">
                          حول: {conversations.find(c => c.other_user.id === selectedConversation)?.product?.title}
                        </p>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[550px] p-4">
                    {messages.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>ابدأ المحادثة بإرسال رسالة</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className={`mb-4 flex ${
                            message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                              message.sender_id === user?.id
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-muted rounded-bl-md'
                            }`}
                          >
                            <p className="break-words text-sm leading-relaxed">{message.content}</p>
                            <p className={`text-xs mt-2 ${
                              message.sender_id === user?.id
                                ? 'text-primary-foreground/70 text-left'
                                : 'text-muted-foreground text-right'
                            }`}>
                              {new Date(message.created_at).toLocaleTimeString('ar-DZ', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </ScrollArea>
                </CardContent>
                
                {/* Message Input */}
                <div className="p-4 border-t bg-muted/20">
                  <div className="flex gap-3">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="اكتب رسالة..."
                      onKeyPress={handleKeyPress}
                      disabled={sending}
                      className="flex-1 rounded-full px-4"
                    />
                    <Button 
                      onClick={sendMessage} 
                      disabled={!newMessage.trim() || sending}
                      size="sm"
                      className="rounded-full px-4"
                    >
                      {sending ? "..." : <Send className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <CardContent className="h-[640px] flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MessageCircle className="w-20 h-20 mx-auto mb-6 opacity-30" />
                  <h3 className="text-lg font-medium mb-2">مرحباً بك في الرسائل</h3>
                  <p className="text-sm">اختر محادثة من القائمة لبدء المراسلة</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Messages;