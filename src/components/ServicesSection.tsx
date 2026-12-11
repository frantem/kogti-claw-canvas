import { useState, memo } from "react";
import LazyImage from "@/components/LazyImage";
import { DikidiButton } from "@/components/booking/DikidiButton";

const ServicesSection = () => {
  const [activeTab, setActiveTab] = useState<'manicure' | 'pedicure'>('manicure');

  const manicureServices = [
    { name: "Коррекция/покрытие ногтей гелем", widget: "192348", image: "/images/services/4fe67fb0-8003-4e98-8f68-7ecc827d5bba.webp" },
    { name: "Наращивание ногтей (длина до 4-х клеток)", widget: "192349", image: "/images/services/5a5fefe4-d334-417b-8e67-e9fd1563b7ae.webp" },
    { name: "Коррекция ногтей с восстановлением архитектуры", widget: "195345", image: "/images/services/ac52d59c-f173-4e8c-bda0-e07b3687552e.webp" },
    { name: "Комбинированный маникюр без покрытия", widget: "192351", image: "/images/services/b0c50a98-cb3f-4518-81bb-8897d4388396.webp" },
    { name: "Комбинированный маникюр + покрытие лаком", widget: "192352", image: "/images/services/e81a2e04-654b-4138-9198-7283d67c442d.webp" },
    { name: "Снятие покрытия + комбинированный маникюр", widget: "192471", image: "/images/services/d7e74cb2-6e4b-46ca-88e0-27733084fb89.webp" },
    { name: "Маникюр мужской", widget: "192472", image: "/images/services/f11a9b3d-0b52-4c87-b221-d4b74c8eb4c1.webp" },
    { name: "Наращивание ногтей ЭКСТРА (длина больше 4-х клеток)", widget: "192473", image: "/images/services/94931675-31c1-47b7-8be5-3f3ea6ea18ec.webp" }
  ];

  const pedicureServices = [
    { name: "педикюр пальчики + покрытие гель-лаком", widget: "192474", image: "/images/services/20348d5e-0d42-4891-8a1b-fc777688060e.webp" },
    { name: "смарт педикюр + пальчики+гель-лак", widget: "192475", image: "/images/services/5f76a2d7-9098-48a7-9551-6d80c029d356.webp" },
    { name: "смарт педикюр + пальчики без покрытия", widget: "192476", image: "/images/services/2ec81cab-cda0-461a-a37e-305b414a0c9d.webp" },
    { name: "только пальчики без покрытия", widget: "192477", image: "/images/services/2863e9a1-5c91-4251-b35e-bff60835aebc.webp" }
  ];

  const currentServices = activeTab === 'manicure' ? manicureServices : pedicureServices;
  
  return (
    <section id="services" className="relative min-h-screen bg-warm py-20">
      {/* Content */}
      <div className="relative z-10 px-6 w-full max-w-6xl mx-auto">
        {/* SEO optimized title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
            Услуги маникюра и педикюра в Витебске
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Профессиональные услуги nail-сервиса в студии красоты KOGTI: маникюр, педикюр, наращивание ногтей и дизайн в Витебске
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="relative mb-12 bg-cream rounded-2xl p-1.5 border border-rosegold-light/60 max-w-md mx-auto">
          <div 
            className={`absolute top-1.5 h-[calc(100%-12px)] w-[calc(50%-6px)] bg-brand rounded-xl transition-all duration-300 ease-out ${
              activeTab === 'manicure' ? 'left-1.5' : 'left-[calc(50%+1.5px)]'
            }`}
          />
          <div className="relative flex">
            <button
              onClick={() => setActiveTab('manicure')}
              className={`flex-1 py-3 px-4 text-center font-medium rounded-xl transition-all duration-300 ${
                activeTab === 'manicure' 
                  ? 'text-primary-foreground'
                  : 'text-foreground hover:text-brand-dark'
              }`}
            >
              Маникюр
            </button>
            <button
              onClick={() => setActiveTab('pedicure')}
              className={`flex-1 py-3 px-4 text-center font-medium rounded-xl transition-all duration-300 ${
                activeTab === 'pedicure' 
                  ? 'text-primary-foreground'
                  : 'text-foreground hover:text-brand-dark'
              }`}
            >
              Педикюр
            </button>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {currentServices.map((service, index) => (
            <DikidiButton
              key={`${activeTab}-${index}`}
              widgetId={service.widget}
              className="block whitespace-normal text-left overflow-hidden hover:shadow-xl transition-all duration-200 cursor-pointer group border-4 border-cream/50 rounded-3xl p-0 h-auto"
              variant="secondary"
            >
              <div className="aspect-square relative overflow-hidden w-full">
                <LazyImage
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  placeholder={true}
                  eager={index < 4}
                  fetchPriority={index < 4 ? 'high' : 'auto'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-scrim/80 via-scrim/20 to-transparent group-hover:from-scrim/90 transition-all duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <h3 className="text-xs md:text-sm font-medium text-on-image leading-snug break-words whitespace-normal group-hover:text-apricot transition-colors duration-300">
                    {service.name}
                  </h3>
                </div>
              </div>
            </DikidiButton>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(ServicesSection);