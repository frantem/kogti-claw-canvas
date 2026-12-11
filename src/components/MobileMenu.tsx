import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const menuItems: { label: string; to: string }[] = [
  { label: "Главная", to: "/" },
  { label: "Услуги", to: "/#services" },
  { label: "Наша команда", to: "/#team" },
  { label: "Контакты", to: "/#contact" },
  { label: "Как нас найти", to: "/#location" },
  { label: "О нас", to: "/about" },
  { label: "Вопросы и ответы", to: "/faq" },
  { label: "Вакансии", to: "/careers" },
];

const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Any navigation closes the menu; scrolling is handled by ScrollManager.
  useEffect(() => {
    setIsOpen(false);
  }, [location.key]);

  return (
    <div className="md:hidden">
      {/* Hamburger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-[60] w-12 h-12 rounded-xl bg-cream/90 backdrop-blur-md border border-rosegold-light/70 shadow-soft flex flex-col items-center justify-center gap-[5px] transition-all duration-300"
        aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
      >
        <span
          className={`block w-5 h-[2px] bg-brand rounded-full transition-all duration-300 origin-center ${
            isOpen ? "rotate-45 translate-y-[7px]" : ""
          }`}
        />
        <span
          className={`block w-5 h-[2px] bg-brand rounded-full transition-all duration-300 ${
            isOpen ? "opacity-0 scale-x-0" : ""
          }`}
        />
        <span
          className={`block w-5 h-[2px] bg-brand rounded-full transition-all duration-300 origin-center ${
            isOpen ? "-rotate-45 -translate-y-[7px]" : ""
          }`}
        />
      </button>

      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[55] bg-cream/95 backdrop-blur-xl transition-all duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col items-center justify-center h-full gap-2">
          {menuItems.map((item, i) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setIsOpen(false)}
              tabIndex={isOpen ? 0 : -1}
              className={`text-xl font-medium text-foreground/80 hover:text-brand hover:bg-rosegold-light/15 py-3 px-8 rounded-xl transition-all duration-300 ${
                isOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{
                transitionDelay: isOpen ? `${i * 50 + 100}ms` : "0ms",
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default MobileMenu;
