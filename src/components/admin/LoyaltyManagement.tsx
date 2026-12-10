import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import QRCode from 'qrcode';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Copy, Download, Loader2, Plus, RefreshCw, Search, Trash2, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { SITE_URL } from '@/lib/seoPages';
import { STAMPS_PER_ROUND, formatPhone, isRewardActive, loyaltyProgress } from '@/lib/loyalty';
import { cn } from '@/lib/utils';

const when = (value: string | null) => (value ? format(new Date(value), 'd MMM yyyy, HH:mm', { locale: ru }) : '—');

const newStationToken = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export function LoyaltyManagement() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const [hoursDraft, setHoursDraft] = useState<string | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['loyalty-admin'] });
  const fail = (error: unknown) => {
    console.error(error);
    toast.error('Не получилось сохранить. Попробуйте ещё раз.');
  };

  const settings = useQuery({
    queryKey: ['loyalty-admin', 'settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('loyalty_settings').select('station_token, cooldown_hours').single();
      if (error) throw error;
      return data;
    },
  });
  const link = settings.data ? `${SITE_URL}/card?s=${settings.data.station_token}` : '';

  const qr = useQuery({
    queryKey: ['loyalty-admin', 'qr', link],
    enabled: !!link,
    staleTime: Infinity,
    queryFn: () => QRCode.toDataURL(link, { width: 900, margin: 2, errorCorrectionLevel: 'M' }),
  });

  const guests = useQuery({
    queryKey: ['loyalty-admin', 'guests', search],
    queryFn: async () => {
      let query = supabase
        .from('loyalty_cards_overview')
        .select('*')
        .order('last_visit_at', { ascending: false, nullsFirst: false })
        .limit(100);
      const text = search.replace(/[,()%*\\"]/g, ' ').trim();
      const digits = search.replace(/\D/g, '');
      if (text) {
        query = digits.length >= 3 ? query.ilike('phone', `%${digits}%`) : query.ilike('name', `%${text}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const stats = useQuery({
    queryKey: ['loyalty-admin', 'stats'],
    queryFn: async () => {
      const dayStart = new Date();
      dayStart.setHours(0, 0, 0, 0);
      const [cards, today] = await Promise.all([
        supabase.from('loyalty_cards').select('id', { count: 'exact', head: true }),
        supabase.from('loyalty_visits').select('id', { count: 'exact', head: true }).gte('created_at', dayStart.toISOString()),
      ]);
      if (cards.error) throw cards.error;
      if (today.error) throw today.error;
      return { guests: cards.count ?? 0, today: today.count ?? 0 };
    },
  });

  const addVisit = useMutation({
    mutationFn: async (cardId: string) => {
      const { error } = await supabase.from('loyalty_visits').insert({ card_id: cardId, source: 'admin' });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Визит отмечен');
      refresh();
    },
    onError: fail,
  });

  const undoVisit = useMutation({
    mutationFn: async (cardId: string) => {
      const { data, error } = await supabase
        .from('loyalty_visits')
        .select('id')
        .eq('card_id', cardId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) return;
      const removed = await supabase.from('loyalty_visits').delete().eq('id', data.id);
      if (removed.error) throw removed.error;
    },
    onSuccess: () => {
      toast.success('Последний визит отменён');
      refresh();
    },
    onError: fail,
  });

  const deleteCard = useMutation({
    mutationFn: async (cardId: string) => {
      const { error } = await supabase.from('loyalty_cards').delete().eq('id', cardId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Карта и данные гостя удалены');
      refresh();
    },
    onError: fail,
  });

  const updateSettings = useMutation({
    mutationFn: async (patch: { station_token?: string; cooldown_hours?: number }) => {
      const { error } = await supabase.from('loyalty_settings').update(patch).eq('id', true);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Сохранено');
      setHoursDraft(null);
      refresh();
    },
    onError: fail,
  });

  const hours = hoursDraft ?? String(settings.data?.cooldown_hours ?? '');
  const hoursNumber = Number(hours);
  const hoursValid = Number.isInteger(hoursNumber) && hoursNumber >= 1 && hoursNumber <= 720;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Ссылка скопирована');
    } catch {
      toast.error('Не получилось скопировать — выделите ссылку вручную');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Карта лояльности</h2>
        <p className="text-muted-foreground">
          Гость прикладывает телефон к метке или сканирует QR-код — визит отмечается сам. 5-й визит — скидка 10%, 10-й — 20%.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Гостей с картой</p>
            <p className="text-3xl font-semibold tabular-nums">{stats.data?.guests ?? '—'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Визитов сегодня</p>
            <p className="text-3xl font-semibold tabular-nums">{stats.data?.today ?? '—'}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Метка для стойки</CardTitle>
          <CardDescription>
            Распечатайте QR-код и запишите эту же ссылку в NFC-метку (приложение «NFC Tools» → «Записать» → «URL»).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {settings.isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : settings.isError ? (
            <p className="text-sm text-destructive">Не получилось загрузить настройки карты.</p>
          ) : (
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="mx-auto w-48 shrink-0 md:mx-0">
                {qr.data ? (
                  <img src={qr.data} alt="QR-код карты лояльности" className="w-full rounded-xl border bg-card" />
                ) : (
                  <div className="aspect-square w-full animate-pulse rounded-xl bg-muted" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="loyalty-link">Ссылка для метки</Label>
                  <Input id="loyalty-link" readOnly value={link} onFocus={(e) => e.target.select()} className="font-mono text-xs" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={copyLink}>
                    <Copy className="mr-2 h-4 w-4" />
                    Скопировать
                  </Button>
                  <Button variant="outline" asChild disabled={!qr.data}>
                    <a href={qr.data ?? '#'} download="kogti-loyalty-qr.png">
                      <Download className="mr-2 h-4 w-4" />
                      Скачать QR
                    </a>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Сменить код
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Сменить код метки?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Старый QR-код и NFC-метка перестанут отмечать визиты — их нужно будет распечатать и записать заново.
                          Карты и штампы гостей сохранятся. Делайте это, если ссылка попала к посторонним.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Отмена</AlertDialogCancel>
                        <AlertDialogAction onClick={() => updateSettings.mutate({ station_token: newStationToken() })}>
                          Сменить код
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="loyalty-hours">Пауза между отметками одного гостя, часов</Label>
                  <div className="flex gap-2">
                    <Input
                      id="loyalty-hours"
                      type="number"
                      min={1}
                      max={720}
                      value={hours}
                      onChange={(e) => setHoursDraft(e.target.value)}
                      className="w-28"
                    />
                    <Button
                      disabled={hoursDraft === null || !hoursValid || updateSettings.isPending}
                      onClick={() => updateSettings.mutate({ cooldown_hours: hoursNumber })}
                    >
                      Сохранить
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Защита от накрутки: повторное сканирование раньше этого срока не добавляет штамп.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Гости</CardTitle>
          <CardDescription>Если гость забыл телефон, отметьте визит вручную.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) =>
                setParams(
                  (prev) => {
                    if (e.target.value) prev.set('q', e.target.value);
                    else prev.delete('q');
                    return prev;
                  },
                  { replace: true },
                )
              }
              placeholder="Поиск по имени или телефону"
              className="pl-9"
            />
          </div>

          {guests.isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : guests.isError ? (
            <p className="text-sm text-destructive">Не получилось загрузить список гостей.</p>
          ) : guests.data.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {search ? 'Никого не нашли.' : 'Пока нет ни одной карты — первая появится после первого сканирования метки.'}
            </p>
          ) : (
            <ul className="divide-y">
              {guests.data.map((guest) => {
                const total = guest.total_visits ?? 0;
                const progress = loyaltyProgress(total);
                const reward = isRewardActive(total, guest.last_visit_at);
                return (
                  <li key={guest.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold">{guest.name}</p>
                        {reward && <Badge>Скидка {progress.discount}% сегодня</Badge>}
                      </div>
                      <a href={`tel:+${guest.phone}`} className="block text-sm text-muted-foreground hover:underline">
                        {formatPhone(guest.phone ?? '')}
                      </a>
                      <div className="flex items-center gap-1" aria-label={`Штампов: ${progress.position} из ${STAMPS_PER_ROUND}`}>
                        {Array.from({ length: STAMPS_PER_ROUND }, (_, i) => (
                          <span
                            key={i}
                            className={cn('h-2.5 w-2.5 rounded-full', i < progress.position ? 'bg-primary' : 'bg-muted-foreground/20')}
                          />
                        ))}
                        <span className="ml-2 text-xs tabular-nums text-muted-foreground">
                          {progress.position}/{STAMPS_PER_ROUND} · всего {total}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">Последний визит: {when(guest.last_visit_at)}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button size="sm" disabled={addVisit.isPending} onClick={() => addVisit.mutate(guest.id!)}>
                        <Plus className="mr-1 h-4 w-4" />
                        Визит
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={total === 0 || undoVisit.isPending}
                        onClick={() => undoVisit.mutate(guest.id!)}
                      >
                        <Undo2 className="mr-1 h-4 w-4" />
                        Отменить
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" aria-label="Удалить карту">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Удалить карту гостя {guest.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Имя, телефон и все штампы будут удалены без возможности восстановить.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteCard.mutate(guest.id!)}>Удалить</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
