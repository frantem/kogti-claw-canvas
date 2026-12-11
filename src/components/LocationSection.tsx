const LocationSection = () => {
  return (
    <section id="location" className="py-20 bg-cream">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            Студия красоты KOGTI в Витебске — как нас найти
          </h2>
          <p className="text-muted-foreground">
            Удобное расположение в центре Витебска для посещения маникюра и педикюра
          </p>
        </div>

        <div className="flex flex-col items-center">
          {/* Yandex Map */}
          <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
            <iframe 
              src="https://yandex.by/map-widget/v1/?z=12&ol=biz&oid=82897023219" 
              width="560" 
              height="400" 
              frameBorder="0"
              className="w-full max-w-[560px] h-[400px]"
              title="Yandex Map - Nail Studio Location"
            />
          </div>

          {/* Address Information with local SEO */}
          <div className="text-center">
            <div className="text-lg text-foreground leading-relaxed space-y-3">
              <h3 className="font-semibold text-xl mb-4">Адрес салона красоты KOGTI в Витебске:</h3>
              <p className="font-semibold">Витебск, ул. Янки Купалы 2</p>
              <p>1 этаж, вход через железную дверь</p>
              <p>За дверью тамбур — мы сразу слева</p>
              <div className="mt-6 p-4 bg-secondary/70 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Как добраться:</strong> Наша студия красоты находится в самом центре Витебска, 
                  рядом с основными транспортными развязками. Удобно добираться на общественном транспорте 
                  и на личном автомобиле.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;