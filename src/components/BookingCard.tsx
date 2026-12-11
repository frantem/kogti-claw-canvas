import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";
import { useState, useMemo, memo } from "react";
import LazyImage from "@/components/LazyImage";
import { DikidiButton } from "@/components/booking/DikidiButton";
import { useSettings } from "@/hooks/useSettings";
import { Phone } from "lucide-react";
const BookingCard = () => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const {
    data: settings
  } = useSettings(['booking_service_title', 'booking_service_subtitle', 'booking_service_image', 'booking_master_name', 'booking_master_avatar', 'booking_master_photos', 'booking_link', 'booking_phone']);
  const bookingData = useMemo(() => {
    let masterPhotos = [];
    try {
      masterPhotos = JSON.parse(settings?.booking_master_photos || '[]');
    } catch (e) {
      masterPhotos = ["/lovable-uploads/58196edf-6796-4ef3-8d8a-9ed421cec0e6.png", "/lovable-uploads/e16237c3-b291-4dbe-8aaa-562788dd5191.png", "/lovable-uploads/14cd72d6-4ee9-44f2-851e-66bdb17cc1a2.png", "/lovable-uploads/fc02b8a7-9d93-48fc-a79a-b0584e950765.png"];
    }
    return {
      serviceTitle: settings?.booking_service_title || 'Маникюр',
      serviceSubtitle: settings?.booking_service_subtitle || '+ pedicure',
      serviceImage: settings?.booking_service_image || '/lovable-uploads/91410034-49dc-4e34-8fa7-4730a6d1e217.png',
      masterName: settings?.booking_master_name || 'Мастер: Аня',
      masterAvatar: settings?.booking_master_avatar || '/lovable-uploads/0037d6a4-735d-49bb-8011-d4ba7f19c613.png',
      masterPhotos,
      bookingLink: settings?.booking_link || 'https://dikidi.ru/#widget=192147',
      phone: settings?.booking_phone || '+7 (999) 123-45-67'
    };
  }, [settings]);
  const getWidgetId = () => {
    const match = bookingData.bookingLink.match(/widget[=\/](\d+)/);
    return match ? match[1] : '192147';
  };
  return <div className="w-full bg-cream/95 backdrop-blur-2xl rounded-[4rem] p-6 shadow-[0_18px_55px_-18px_hsl(var(--foreground)/0.38),0_4px_18px_-8px_hsl(var(--brand)/0.28)] ring-1 ring-on-image/40 border border-rosegold-light/40">

      {/* Service Card */}
      <div className="rounded-[4rem] p-6 mb-3 -mt-[20px] -mx-[20px] bg-secondary/70">
        <div className="flex items-center gap-4">
          {/* Oval image with KOGTI text */}
          <div className="relative -mt-4 -ml-4 -mb-4">
            <div className="w-24 h-36 rounded-[4rem] border-2 border-cream shadow-md overflow-hidden relative">
              <LazyImage src={bookingData.serviceImage} alt="Маникюр в студии KOGTI" wrapperClassName="w-full h-full" imgClassName="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-scrim/30 rounded-[4rem] flex items-center justify-center">
                <span className="text-on-image text-xs font-bold text-center leading-tight px-1">Янки Купалы 2</span>
              </div>
            </div>
          </div>
          
          {/* Content on the right */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-foreground text-sm">{bookingData.serviceTitle}</h3>
                <p className="text-xs text-muted-foreground">{bookingData.serviceSubtitle}</p>
              </div>
              <span className="bg-rosegold-light/40 text-brand-dark text-xs px-2 py-1 rounded-full font-medium">рекомендуем</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="w-12 h-12 border-2 border-cream">
                  <AvatarImage src={bookingData.masterAvatar} alt="Stylist" className="object-cover" />
                  <AvatarFallback>ET</AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-cream rounded-full flex items-center justify-center border border-rosegold-light">
                  <Check className="w-2.5 h-2.5 text-brand" strokeWidth={3} />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">{bookingData.masterName}</p>
                <div className="flex items-center">
                  <span className="text-peach text-lg">★★★★★</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Date & Time Selection */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-start mb-6">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground mb-2">Работы мастера</p>
          <div className="flex -space-x-3">
            {bookingData.masterPhotos && bookingData.masterPhotos.length > 0 ? <>
                {bookingData.masterPhotos.slice(0, 3).map((photo, index) => <Dialog key={index}>
                    <DialogTrigger asChild>
                      <div className="relative w-12 h-12 flex-shrink-0 rounded-full border-2 border-cream cursor-pointer hover:scale-105 hover:z-10 transition-all shadow-md overflow-hidden aspect-square" style={{
                  zIndex: index
                }}>
                        <LazyImage src={photo} alt={`Master work ${index + 1}`} wrapperClassName="w-full h-full rounded-full overflow-hidden aspect-square" imgClassName="w-full h-full object-cover" placeholder={true} />
                        {index === 2 && bookingData.masterPhotos.length > 3 && <div className="absolute inset-0 bg-scrim/60 text-on-image text-xs font-medium rounded-full flex items-center justify-center">
                            +{bookingData.masterPhotos.length - 2}
                          </div>}
                      </div>
                    </DialogTrigger>
                      <DialogContent className="max-w-[95vw] sm:max-w-2xl w-full p-0 bg-scrim/95 border-none rounded-2xl overflow-hidden [&>button]:text-on-image/70 [&>button]:hover:text-on-image [&>button]:top-3 [&>button]:right-3 [&>button]:z-20">
                        <Carousel className="w-full" opts={{ loop: true, dragFree: false }}>
                          <CarouselContent>
                            {bookingData.masterPhotos.map((photo, photoIndex) => <CarouselItem key={photoIndex}>
                                <div className="flex items-center justify-center p-2 sm:p-4">
                                  <img src={photo} alt={`Nail work ${photoIndex + 1}`} className="w-full h-auto max-h-[80vh] object-contain rounded-xl" />
                                </div>
                              </CarouselItem>)}
                          </CarouselContent>
                          <CarouselPrevious className="left-2 sm:left-3 h-10 w-10 bg-cream/15 hover:bg-cream/25 border-none text-on-image backdrop-blur-sm" />
                          <CarouselNext className="right-2 sm:right-3 h-10 w-10 bg-cream/15 hover:bg-cream/25 border-none text-on-image backdrop-blur-sm" />
                        </Carousel>
                      </DialogContent>
                  </Dialog>)}
              </> : <div className="text-xs text-muted-foreground">Нет фотографий</div>}
          </div>
        </div>
        
        <Separator orientation="vertical" className="h-16 justify-self-center mx-4" />
        
        <div className="min-w-0 flex flex-col items-end justify-center">
          <p className="text-xs text-muted-foreground mb-2">Звоните 9:00-21:00</p>
          <a href={`tel:${bookingData.phone.replace(/[^+\d]/g, '')}`} className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-primary-foreground px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-md">
            <Phone className="w-4 h-4" />
            Позвонить
          </a>
        </div>
      </div>

      {/* Booking Button */}
      <DikidiButton widgetId={getWidgetId()} className="w-full py-4 font-semibold text-base" />

      <p className="text-xs text-muted-foreground text-center mt-3 leading-relaxed">При записи Вы получаете карту клиента с персональной скидкой 20%</p>
    </div>;
};
export default memo(BookingCard);