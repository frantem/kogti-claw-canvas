import { useEffect, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Loader2, Nfc, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import StampCard from "@/components/loyalty/StampCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEVICE_KEY,
  STAMPS_PER_ROUND,
  isRewardActive,
  loyaltyProgress,
  normalizePhone,
  visitsWord,
} from "@/lib/loyalty";
import { celebrate, playStampSound, vibrate } from "@/lib/loyaltyEffects";

interface CardData {
  name: string;
  total_visits: number;
  last_visit_at: string | null;
}
interface CheckInResult {
  status: "stamped" | "cooldown" | "need_registration" | "invalid_station" | "invalid_input";
  card?: CardData;
  device_token?: string | null;
  is_new?: boolean;
}
interface Registration {
  phone: string;
  name: string;
}

const readDevice = () => {
  try {
    return localStorage.getItem(DEVICE_KEY);
  } catch {
    return null;
  }
};
const writeDevice = (token: string | null) => {
  try {
    if (token) localStorage.setItem(DEVICE_KEY, token);
    else localStorage.removeItem(DEVICE_KEY);
  } catch {
    // private mode: the card still works for this visit
  }
};

const fieldClass =
  "h-12 rounded-2xl border-tropical-gold/25 bg-tropical-cream/5 text-base text-tropical-cream placeholder:text-tropical-cream/35 focus-visible:ring-tropical-gold focus-visible:ring-offset-0";

const Shell = ({ children }: { children: React.ReactNode }) => (
  <main className="relative min-h-[100dvh] overflow-hidden bg-tropical-dark text-tropical-cream">
    <Helmet>
      <title>Карта гостя | KOGTI</title>
    </Helmet>
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -right-24 -top-24 h-80 w-80 animate-drift rounded-full bg-tropical-gold/15 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-96 w-96 animate-drift rounded-full bg-tropical-green-light/50 blur-3xl [animation-delay:-7s]" />
    </div>
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-sm flex-col px-5 pb-8 pt-10">{children}</div>
  </main>
);

const Footer = () => (
  <p className="mt-auto pt-10 text-center text-xs text-tropical-cream/40">
    <Link to="/" className="underline-offset-4 transition-colors hover:text-tropical-gold hover:underline">
      kogtistudio.by
    </Link>
    {" · "}Витебск, ул. Янки Купалы 2
  </p>
);

const Clock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums">
      {now.toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", second: "2-digit" })}
    </span>
  );
};

const RegistrationForm = ({
  pending,
  serverError,
  onSubmit,
}: {
  pending: boolean;
  serverError: string | null;
  onSubmit: (data: Registration) => void;
}) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+375 ");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = normalizePhone(phone);
    if (!cleanName) return setError("Напишите, как к вам обращаться");
    if (cleanName.length > 60) return setError("Имя слишком длинное");
    if (!cleanPhone) return setError("Проверьте номер телефона");
    if (!consent) return setError("Отметьте согласие на обработку данных");
    setError(null);
    onSubmit({ name: cleanName, phone: cleanPhone });
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mt-6 animate-rise-in space-y-4 rounded-3xl border border-tropical-gold/20 bg-tropical-green/40 p-5 backdrop-blur-xl [animation-delay:150ms]"
    >
      <div className="space-y-1.5">
        <Label htmlFor="loyalty-name" className="text-xs uppercase tracking-[0.2em] text-tropical-cream/60">
          Имя
        </Label>
        <Input
          id="loyalty-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          autoComplete="given-name"
          maxLength={60}
          placeholder="Анна"
          className={fieldClass}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="loyalty-phone" className="text-xs uppercase tracking-[0.2em] text-tropical-cream/60">
          Телефон
        </Label>
        <Input
          id="loyalty-phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError(null);
          }}
          autoComplete="tel"
          maxLength={24}
          placeholder="+375 29 123-45-67"
          className={fieldClass}
        />
      </div>
      <div className="flex items-start gap-3 pt-1">
        <Checkbox
          id="loyalty-consent"
          checked={consent}
          onCheckedChange={(value) => setConsent(value === true)}
          className="mt-0.5 h-5 w-5 rounded-md border-tropical-gold/60 data-[state=checked]:bg-tropical-gold data-[state=checked]:text-tropical-dark"
        />
        <Label htmlFor="loyalty-consent" className="text-xs font-normal leading-relaxed text-tropical-cream/70">
          Согласна на обработку имени и телефона для карты гостя согласно{" "}
          <Link to="/privacy" className="text-tropical-gold underline underline-offset-2">
            политике конфиденциальности
          </Link>
        </Label>
      </div>
      {(error || serverError) && (
        <p role="alert" className="text-sm text-destructive-foreground">
          <span className="rounded-lg bg-destructive/80 px-2 py-1">{error || serverError}</span>
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-modern flex w-full items-center justify-center gap-2 disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Получить карту
      </button>
    </form>
  );
};

const LoyaltyCard = () => {
  const [params, setParams] = useSearchParams();
  const [station, setStation] = useState(() => params.get("s"));
  const [device, setDevice] = useState(readDevice);
  const [revealed, setRevealed] = useState(false);
  const callCheckIn = async (registration?: Registration) => {
    const { data, error } = await supabase.rpc("loyalty_check_in", {
      p_station: station ?? "",
      p_device: device ?? undefined,
      p_phone: registration?.phone,
      p_name: registration?.name,
    });
    if (error) throw error;
    return data as unknown as CheckInResult;
  };

  // One scan = one request: a query is not repeated when the page re-renders or remounts.
  const scan = useQuery({
    queryKey: ["loyalty-scan", station],
    enabled: !!station,
    queryFn: () => callCheckIn(),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnReconnect: false,
  });
  const register = useMutation({ mutationFn: callCheckIn });

  const stored = useQuery({
    queryKey: ["loyalty-card", device],
    enabled: !!device && !station,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("loyalty_get_card", { p_device: device! });
      if (error) throw error;
      return data as unknown as { status: "ok" | "unknown"; card?: CardData };
    },
  });

  const result = station ? (register.data ?? scan.data) : undefined;

  useEffect(() => {
    if (!result) return;
    if (result.device_token) {
      writeDevice(result.device_token);
      setDevice(result.device_token);
    }
    if (result.status === "stamped" || result.status === "cooldown") {
      // Drop the studio code from the address so a saved link only opens the card.
      setParams(
        (prev) => {
          prev.delete("s");
          return prev;
        },
        { replace: true },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  useEffect(() => {
    if (stored.data?.status === "unknown") {
      writeDevice(null);
      setDevice(null);
    }
  }, [stored.data]);

  const card = station ? result?.card : stored.data?.card;
  const stamped = result?.status === "stamped";
  const progress = loyaltyProgress(card?.total_visits ?? 0);

  // The stamp lands a moment after the card appears.
  useEffect(() => {
    if (!stamped) return;
    const timer = window.setTimeout(() => {
      setRevealed(true);
      vibrate(progress.discount > 0);
      playStampSound(progress.discount > 0);
      if (progress.discount > 0) window.setTimeout(() => celebrate(progress.discount === 20), 350);
    }, 750);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamped]);

  const loading = station ? scan.isLoading : !!device && stored.isLoading;
  const failed = station ? scan.isError || register.isError : stored.isError;
  const needsRegistration = result?.status === "need_registration" || result?.status === "invalid_input";

  if (card) {
    const settled = !stamped || revealed;
    const shownStamps = settled ? progress.position : progress.position - 1;
    const rewardActive = settled && isRewardActive(card.total_visits, card.last_visit_at);
    const headline = stamped
      ? result?.is_new
        ? "Добро пожаловать в KOGTI"
        : "Визит отмечен"
      : `Здравствуйте, ${card.name}`;

    return (
      <Shell>
        <header className="animate-rise-in text-center">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-tropical-gold">
            {stamped ? card.name : "Ваша карта гостя"}
          </p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight">{headline}</h1>
        </header>

        <StampCard
          name={card.name}
          stamps={shownStamps}
          fresh={stamped && revealed ? progress.position : null}
          round={progress.round}
          className="mt-7 animate-rise-in [animation-delay:120ms]"
        />

        {result?.status === "cooldown" && (
          <p className="mx-auto mt-5 inline-flex animate-rise-in items-center gap-2 rounded-full border border-tropical-gold/25 bg-tropical-green/50 px-4 py-2 text-sm text-tropical-cream/80 backdrop-blur-md">
            <Check className="h-4 w-4 text-tropical-gold" />
            Сегодняшний визит уже отмечен
          </p>
        )}

        {rewardActive && (
          <section
            aria-live="polite"
            className="relative mt-6 animate-rise-in overflow-hidden rounded-3xl bg-gradient-to-br from-tropical-gold-light to-tropical-gold p-6 text-center text-tropical-dark shadow-[0_20px_50px_-18px_hsl(var(--tropical-gold)/0.8)]"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sheen bg-gradient-to-r from-transparent via-tropical-cream/60 to-transparent"
            />
            <p className="relative text-[0.7rem] font-semibold uppercase tracking-[0.3em]">Ваш подарок сегодня</p>
            <p className="relative mt-1 text-7xl font-semibold leading-none tracking-tighter">−{progress.discount}%</p>
            <p className="relative mt-3 text-sm font-medium">Скидка на этот визит — покажите экран администратору</p>
            <p className="relative mt-3 text-xs opacity-70">
              <Clock />
            </p>
          </section>
        )}

        <section className="mt-6 animate-rise-in rounded-3xl border border-tropical-gold/15 bg-tropical-green/40 p-5 backdrop-blur-xl [animation-delay:240ms]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-tropical-cream/70">
              {progress.position === STAMPS_PER_ROUND ? "Круг пройден" : "До подарка"}
            </p>
            <p className="text-sm tabular-nums text-tropical-cream/50">
              {shownStamps} / {STAMPS_PER_ROUND}
            </p>
          </div>
          <p className="mt-1 text-lg font-medium leading-snug">
            {progress.nextRewardIn === 1 ? "Следующий визит" : `Ещё ${progress.nextRewardIn} ${visitsWord(progress.nextRewardIn)}`}
            {" — и скидка "}
            <span className="text-tropical-gold">{progress.nextDiscount}%</span>
          </p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-tropical-cream/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-tropical-gold to-tropical-gold-light transition-[width] duration-700 ease-out"
              style={{ width: `${(shownStamps / STAMPS_PER_ROUND) * 100}%` }}
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-tropical-cream/50">
            Каждый 5-й визит — скидка 10%, каждый 10-й — 20%. При следующем визите просто приложите телефон к метке на
            стойке администратора.
          </p>
        </section>
        <Footer />
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="animate-rise-in text-center">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-tropical-gold">Карта гостя</p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">
          {needsRegistration ? "Ваша карта почти готова" : "Подарки за каждый визит"}
        </h1>
        <p className="mx-auto mt-2 max-w-[16rem] text-sm text-tropical-cream/60">Каждый 5-й визит — скидка 10%, каждый 10-й — 20%</p>
      </header>

      <StampCard
        name="Ваше имя"
        stamps={0}
        className={needsRegistration ? "mt-7 animate-rise-in" : "mt-7 animate-rise-in opacity-90"}
      />

      {loading && (
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-tropical-cream/70">
          <Loader2 className="h-4 w-4 animate-spin text-tropical-gold" />
          Открываем вашу карту…
        </p>
      )}

      {needsRegistration && (
        <RegistrationForm
          pending={register.isPending}
          serverError={result?.status === "invalid_input" ? "Проверьте имя и номер телефона" : null}
          onSubmit={(data) => register.mutate(data)}
        />
      )}

      {!loading && failed && (
        <div className="mt-8 animate-rise-in rounded-3xl border border-tropical-gold/20 bg-tropical-green/40 p-5 text-center backdrop-blur-xl">
          <p className="text-sm text-tropical-cream/80">Не получилось связаться со студией. Проверьте интернет и попробуйте ещё раз.</p>
          <button
            type="button"
            onClick={() => (register.isError ? register.mutate(register.variables) : station ? scan.refetch() : stored.refetch())}
            className="btn-modern mt-4 inline-flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Повторить
          </button>
        </div>
      )}

      {!loading && !failed && result?.status === "invalid_station" && (
        <div className="mt-8 animate-rise-in rounded-3xl border border-tropical-gold/20 bg-tropical-green/40 p-5 text-center backdrop-blur-xl">
          <p className="text-sm text-tropical-cream/80">
            Этот код больше не действует. Попросите администратора показать актуальный — визит отметим за секунду.
          </p>
          {device && (
            <button type="button" onClick={() => setStation(null)} className="btn-secondary mt-4">
              Открыть мою карту
            </button>
          )}
        </div>
      )}

      {!loading && !failed && !station && !card && (
        <div className="mt-8 animate-rise-in rounded-3xl border border-tropical-gold/20 bg-tropical-green/40 p-5 text-center backdrop-blur-xl [animation-delay:150ms]">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tropical-gold/15 text-tropical-gold">
            <Nfc className="h-6 w-6" />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-tropical-cream/80">
            Приложите телефон к метке KOGTI на стойке администратора или наведите камеру на QR-код — карта откроется сама.
          </p>
        </div>
      )}
      <Footer />
    </Shell>
  );
};

export default LoyaltyCard;
