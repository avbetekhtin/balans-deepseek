window.__ModuleLoader__.load({
  id: '@local/balance-widget',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useSyncExternalStore, useRef, useLayoutEffect } = React;

    const NS = 'balance-widget';
    const LAYOUT_KEY = 'dsh.balance-widget.layout.v1';
    const NOTIFIED_KEY = 'dsh.balance-widget.notified.v1';
    const CLIENT_VERSION = '0.3.0-rc.5';
    const PRICING_URL = 'https://api-docs.deepseek.com/quick_start/pricing/';
    const REFRESH_MS = 5 * 60 * 1000;
    const WARN_MS = 15 * 60 * 1000;
    const SECOND = 1000;
    const MINUTE = 60 * SECOND;
    const HOUR = 60 * MINUTE;
    const DAY = 24 * HOUR;
    const BJ_OFFSET = 8 * HOUR;
    const CARD_WIDTH = 300;

    const DICTS = {
      en: {
        title: 'DeepSeek balance',
        balanceLabel: 'Balance',
        bonusLabel: 'Bonus',
        cheap: 'Off-peak',
        expensive: 'Peak',
        untilRise: 'price rise in {time}',
        untilCheap: 'off-peak in {time}',
        alertShort: '⚠ price rise in {time}',
        alertTitle: 'Price rises in {time}',
        alertWhen: '{start}–{end} · peak pricing',
        alertAnnounce: 'Peak pricing is about to start at {start}',
        peakSchedule: 'Peak: {windows} (your time)',
        rules: 'Peak pricing applies on Beijing weekdays (except Chinese public holidays) from 09:00 to 12:00 and from 14:00 to 18:00 (UTC+8). At all other times rates are half price.',
        calendarNote: 'Official Chinese public holidays for 2026–2027 are included. After 2027 the calendar may be incomplete.',
        dragHint: 'Drag the card by its header to move it.',
        moveHandle: 'Move widget. Arrow keys move it; hold Shift for larger steps.',
        updated: 'Balance updated at {time}',
        refresh: 'Refresh balance',
        refreshBusy: 'Refreshing…',
        refreshFailed: 'Could not load the balance',
        retry: 'Retry',
        signedOut: 'Sign in to your DeepSeek account',
        signedOutHint: 'Your balance will appear here automatically.',
        loading: 'Loading…',
        balanceUnavailable: 'Balance unavailable',
        dock: 'Dock in the sidebar',
        undock: 'Move to the workspace',
        collapse: 'Collapse to a compact view',
        expand: 'Expand the widget',
        details: 'Pricing rules',
        detailsOn: 'Hide pricing rules',
        notifications: 'Notify me 15 minutes before a price rise',
        notificationsOn: 'Notifications are on',
        notificationsBlocked: 'Notifications are blocked in browser settings',
        notificationsUnsupported: 'Notifications are unavailable in this window',
        notifyTitle: 'DeepSeek peak pricing is about to start',
        notifyBody: 'In {time}, peak pricing starts ({start}–{end}). Off-peak rates apply right now.',
        source: 'DeepSeek pricing rules',
        durationDH: '{d} d {h} h',
        durationHM: '{h} h {m} min',
        durationMS: '{m} min {s} s',
        durationS: '{s} s',
        timelineAria: 'Next 24 hours: peak and off-peak periods',
        openWidget: 'Open the balance widget',
        dockedHint: 'Click to move the widget to the workspace',
        now: 'now',
        in24: 'in 24 h',
      },
      ru: {
        title: 'Баланс DeepSeek',
        balanceLabel: 'Баланс',
        bonusLabel: 'Бонус',
        cheap: 'Дёшево',
        expensive: 'Дорого',
        untilRise: 'до подорожания {time}',
        untilCheap: 'дешёвый тариф через {time}',
        alertShort: '⚠ подорожание через {time}',
        alertTitle: 'Через {time} начнётся дорогой тариф',
        alertWhen: '{start}–{end} · дорогой тариф',
        alertAnnounce: 'Скоро начнётся дорогой тариф — в {start}',
        peakSchedule: 'Пик: {windows} (ваше время)',
        rules: 'Дорогой тариф действует по будням по Пекину (кроме праздников КНР) с 09:00 до 12:00 и с 14:00 до 18:00 (UTC+8). В остальное время — вдвое дешевле.',
        calendarNote: 'Учтены официальные праздники КНР на 2026–2027 гг.; после 2027 календарь может быть неполным.',
        dragHint: 'Перетащите карточку за заголовок, чтобы переместить её.',
        moveHandle: 'Перемещение виджета. Стрелки — сдвинуть, Shift — быстрее.',
        updated: 'Баланс обновлён в {time}',
        refresh: 'Обновить баланс',
        refreshBusy: 'Обновляем…',
        refreshFailed: 'Не удалось получить баланс',
        retry: 'Повторить',
        signedOut: 'Войдите в аккаунт DeepSeek',
        signedOutHint: 'Баланс появится здесь автоматически.',
        loading: 'Загрузка…',
        balanceUnavailable: 'Баланс недоступен',
        dock: 'Закрепить в боковой панели',
        undock: 'Переместить в рабочую область',
        collapse: 'Свернуть в компактный вид',
        expand: 'Развернуть виджет',
        details: 'Правила тарификации',
        detailsOn: 'Скрыть правила тарификации',
        notifications: 'Уведомлять за 15 минут о подорожании',
        notificationsOn: 'Уведомления включены',
        notificationsBlocked: 'Уведомления запрещены в настройках браузера',
        notificationsUnsupported: 'Уведомления недоступны в этом окне',
        notifyTitle: 'Скоро подорожает тариф DeepSeek',
        notifyBody: 'Через {time} начнётся дорогой период ({start}–{end}). Сейчас действует дешёвый тариф.',
        source: 'Правила тарификации DeepSeek',
        durationDH: '{d} дн {h} ч',
        durationHM: '{h} ч {m} мин',
        durationMS: '{m} мин {s} с',
        durationS: '{s} с',
        timelineAria: 'Ближайшие 24 часа: дорогие и дешёвые периоды',
        openWidget: 'Открыть виджет баланса',
        dockedHint: 'Нажмите, чтобы переместить виджет в рабочую область',
        now: 'сейчас',
        in24: 'через 24 ч',
      },
      zh: {
        title: 'DeepSeek 余额',
        balanceLabel: '余额',
        bonusLabel: '赠金',
        cheap: '空闲',
        expensive: '高峰',
        untilRise: '距涨价还有 {time}',
        untilCheap: '距空闲时段还有 {time}',
        alertShort: '⚠ {time} 后涨价',
        alertTitle: '{time} 后开始高峰时段',
        alertWhen: '{start}–{end} · 高峰价格',
        alertAnnounce: '高峰时段即将于 {start} 开始',
        peakSchedule: '高峰：{windows}（本地时间）',
        rules: '高峰时段为北京时间（UTC+8）周一至周五（不含中国法定节假日）的 09:00–12:00 和 14:00–18:00。其余时段按半价计费。',
        calendarNote: '已包含 2026–2027 年中国法定节假日；2027 年之后日历可能不完整。',
        dragHint: '拖动标题栏可移动卡片。',
        moveHandle: '移动小组件：方向键移动，按住 Shift 加速。',
        updated: '余额更新于 {time}',
        refresh: '刷新余额',
        refreshBusy: '正在刷新…',
        refreshFailed: '无法获取余额',
        retry: '重试',
        signedOut: '请登录 DeepSeek 账号',
        signedOutHint: '登录后余额会自动显示在这里。',
        loading: '加载中…',
        balanceUnavailable: '余额不可用',
        dock: '固定到侧边栏',
        undock: '移到工作区',
        collapse: '收起为紧凑视图',
        expand: '展开组件',
        details: '计费规则',
        detailsOn: '隐藏计费规则',
        notifications: '涨价前 15 分钟通知我',
        notificationsOn: '通知已开启',
        notificationsBlocked: '浏览器设置已禁止通知',
        notificationsUnsupported: '此窗口不支持通知',
        notifyTitle: 'DeepSeek 高峰价格即将开始',
        notifyBody: '{time} 后开始高峰时段（{start}–{end}）。现在仍是空闲时段。',
        source: 'DeepSeek 计费规则',
        durationDH: '{d}天 {h}小时',
        durationHM: '{h}小时 {m}分',
        durationMS: '{m}分 {s}秒',
        durationS: '{s}秒',
        timelineAria: '未来 24 小时的高峰与空闲时段',
        openWidget: '打开余额小组件',
        dockedHint: '点击将小组件移到工作区',
        now: '现在',
        in24: '24 小时后',
      },
    };

    /**
     * Official Chinese public holidays (the days off) for 2026 and 2027, from
     * the State Council General Office notices published on 2025-11-04 and
     * 2026-11-05. The pricing rule already makes every Saturday and Sunday
     * off-peak, including make-up working weekends, so only dates inside these
     * holiday periods are needed here.
     */
    const HOLIDAY_RANGES = [
      ['2026-01-01', '2026-01-03'],
      ['2026-02-15', '2026-02-23'],
      ['2026-04-04', '2026-04-06'],
      ['2026-05-01', '2026-05-05'],
      ['2026-06-19', '2026-06-21'],
      ['2026-09-25', '2026-09-27'],
      ['2026-10-01', '2026-10-07'],
      ['2027-01-01', '2027-01-03'],
      ['2027-02-05', '2027-02-13'],
      ['2027-04-03', '2027-04-05'],
      ['2027-05-01', '2027-05-05'],
      ['2027-06-09', '2027-06-09'],
      ['2027-09-15', '2027-09-15'],
      ['2027-10-01', '2027-10-07'],
    ];

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function dayKey(year, month, day) {
      return year + '-' + pad2(month) + '-' + pad2(day);
    }

    function buildHolidaySet(ranges) {
      const days = new Set();
      for (const [from, to] of ranges) {
        const fromParts = from.split('-').map(Number);
        const toParts = to.split('-').map(Number);
        const end = Date.UTC(toParts[0], toParts[1] - 1, toParts[2]);
        let cursor = Date.UTC(fromParts[0], fromParts[1] - 1, fromParts[2]);
        while (cursor <= end) {
          const date = new Date(cursor);
          days.add(dayKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()));
          cursor += DAY;
        }
      }
      return days;
    }

    const HOLIDAYS = buildHolidaySet(HOLIDAY_RANGES);

    function isWeekendUtcDay(day) {
      return day === 0 || day === 6;
    }

    /**
     * Peak/off-peak segments for one Beijing calendar date, as UTC instants.
     * Beijing is a fixed UTC+8 zone with no daylight-saving transitions.
     */
    function segmentsForBeijingDate(year, month, day) {
      const utcMidnight = Date.UTC(year, month - 1, day);
      const weekday = new Date(utcMidnight).getUTCDay();
      const dayStart = utcMidnight - BJ_OFFSET;
      if (isWeekendUtcDay(weekday) || HOLIDAYS.has(dayKey(year, month, day))) {
        return [{ start: dayStart, end: dayStart + DAY, peak: false }];
      }
      return [
        { start: dayStart, end: dayStart + 9 * HOUR, peak: false },
        { start: dayStart + 9 * HOUR, end: dayStart + 12 * HOUR, peak: true },
        { start: dayStart + 12 * HOUR, end: dayStart + 14 * HOUR, peak: false },
        { start: dayStart + 14 * HOUR, end: dayStart + 18 * HOUR, peak: true },
        { start: dayStart + 18 * HOUR, end: dayStart + DAY, peak: false },
      ];
    }

    /**
     * Build a contiguous schedule covering a day before `nowMs` and three
     * weeks after it. Returns the current segment, the next transitions and a
     * 24-hour strip for display. `alertActive` is true only inside the
     * 15-minute window immediately before a peak period starts.
     */
    function buildSchedule(nowMs) {
      const beijing = new Date(nowMs + BJ_OFFSET);
      const base = Date.UTC(beijing.getUTCFullYear(), beijing.getUTCMonth(), beijing.getUTCDate() - 1);
      const segments = [];
      for (let i = 0; i < 24; i += 1) {
        const date = new Date(base + i * DAY);
        const parts = segmentsForBeijingDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
        for (const part of parts) {
          const last = segments[segments.length - 1];
          if (last && last.peak === part.peak && last.end === part.start) {
            last.end = part.end;
          } else {
            segments.push({ start: part.start, end: part.end, peak: part.peak });
          }
        }
      }

      let currentIndex = segments.findIndex((segment) => segment.start <= nowMs && segment.end > nowMs);
      if (currentIndex === -1) currentIndex = 0;
      const current = segments[currentIndex];
      let nextPeak = null;
      for (let i = currentIndex + 1; i < segments.length; i += 1) {
        if (segments[i].peak) {
          nextPeak = segments[i];
          break;
        }
      }

      const timelineEnd = nowMs + DAY;
      const timeline = [];
      for (const segment of segments) {
        const start = Math.max(segment.start, nowMs);
        const end = Math.min(segment.end, timelineEnd);
        if (end <= start) continue;
        timeline.push({
          start,
          end,
          peak: segment.peak,
          width: ((end - start) / DAY) * 100,
        });
      }

      const untilPeak = nextPeak ? nextPeak.start - nowMs : Infinity;
      const alertActive = !current.peak && nextPeak !== null && untilPeak > 0 && untilPeak <= WARN_MS;

      return {
        currentPeak: current.peak,
        currentStart: current.start,
        currentEnd: current.end,
        nextPeakStart: nextPeak ? nextPeak.start : null,
        nextPeakEnd: nextPeak ? nextPeak.end : null,
        alertActive,
        alertStartsAt: alertActive ? nextPeak.start : null,
        alertEndsAt: alertActive ? nextPeak.end : null,
        timeline,
      };
    }

    /**
     * Describe the two local-time peak windows on the next Beijing peak day.
     * `formatTime(ms)` supplies the local display clock.
     */
    function describePeakWindows(nowMs, formatTime) {
      const beijing = new Date(nowMs + BJ_OFFSET);
      const base = Date.UTC(beijing.getUTCFullYear(), beijing.getUTCMonth(), beijing.getUTCDate());
      for (let i = 0; i < 40; i += 1) {
        const date = new Date(base + i * DAY);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        const weekday = date.getUTCDay();
        if (isWeekendUtcDay(weekday) || HOLIDAYS.has(dayKey(year, month, day))) continue;
        const dayStart = Date.UTC(year, month - 1, day) - BJ_OFFSET;
        const windows = [
          [dayStart + 9 * HOUR, dayStart + 12 * HOUR],
          [dayStart + 14 * HOUR, dayStart + 18 * HOUR],
        ].filter(([, end]) => end > nowMs);
        if (windows.length === 0) continue;
        return windows.map(([start, end]) => formatTime(start) + '–' + formatTime(end)).join(', ');
      }
      return '';
    }

    const formatterCache = new Map();

    function getTimeFormatter(localeId) {
      const key = String(localeId || 'en');
      let formatter = formatterCache.get(key);
      if (!formatter) {
        try {
          formatter = new Intl.DateTimeFormat(key, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
        } catch {
          formatter = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
        }
        formatterCache.set(key, formatter);
      }
      return formatter;
    }

    function fmtClock(ms) {
      const totalSeconds = Math.max(0, Math.ceil(ms / SECOND));
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return minutes + ':' + pad2(seconds);
    }

    function fmtDuration(ms, t) {
      const totalSeconds = Math.max(0, Math.ceil(ms / SECOND));
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      if (days > 0) return t('durationDH', { d: days, h: hours });
      if (hours > 0) return t('durationHM', { h: hours, m: minutes });
      if (minutes > 0) return t('durationMS', { m: minutes, s: seconds });
      return t('durationS', { s: seconds });
    }

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function formatBalance(amount, symbol) {
      const raw = String(amount == null ? '' : amount).trim();
      const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(raw);
      if (!match || (match[2] === '' && (match[3] === undefined || match[3] === ''))) return symbol + raw;
      const negative = match[1] === '-';
      const integerPart = match[2] || '';
      const fractionPart = match[3] || '';
      const exponent = match[4] ? Number(match[4]) : 0;
      if (!Number.isFinite(exponent) || Math.abs(exponent) > 1000) return symbol + raw;
      const digits = integerPart + fractionPart;
      const point = integerPart.length + exponent;
      let integer;
      let fraction;
      if (point <= 0) {
        integer = '0';
        fraction = '0'.repeat(-point) + digits;
      } else if (point >= digits.length) {
        integer = digits + '0'.repeat(point - digits.length);
        fraction = '';
      } else {
        integer = digits.slice(0, point);
        fraction = digits.slice(point);
      }
      integer = integer.replace(/^0+(?=\d)/, '') || '0';
      let two = (fraction + '00').slice(0, 2);
      // The account page truncates positive amounts but uses toFixed for
      // negative ones; mirror that so both places show the same number.
      if (negative) {
        const rest = fraction.slice(2);
        if (rest && rest.charAt(0) >= '5') {
          const cents = BigInt(integer) * 100n + BigInt(two) + 1n;
          const centsText = cents.toString().padStart(3, '0');
          integer = centsText.slice(0, -2).replace(/^0+(?=\d)/, '') || '0';
          two = centsText.slice(-2);
        }
      }
      const zeroInteger = /^0+$/.test(integer);
      const zeroFraction = /^0+$/.test(two);
      const hasMore = /[1-9]/.test(fraction.slice(2));
      if (zeroInteger && zeroFraction && !hasMore) return symbol + '0.00';
      if (zeroInteger && zeroFraction && hasMore) return (negative ? '-' : '<') + symbol + '0.01';
      const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return (negative ? '-' : '') + symbol + grouped + '.' + two;
    }

    function walletText(wallets) {
      return (wallets || [])
        .map((wallet) => formatBalance(wallet && wallet.balance, wallet && wallet.currency === 'CNY' ? '¥' : '$'))
        .join(' · ');
    }

    function hasPositiveBonus(wallets) {
      return (wallets || []).some((wallet) => {
        const amount = Number(wallet && wallet.balance);
        return Number.isFinite(amount) && amount > 0;
      });
    }

    function readNotificationPermission() {
      try {
        if (typeof Notification === 'undefined') return 'unsupported';
        return Notification.permission || 'default';
      } catch {
        return 'unsupported';
      }
    }

    const CSS = `
.dshbw-root, .dshbw-root * { box-sizing: border-box; }
.dshbw-root { font-family: inherit; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.35; }
.dshbw-card { position: fixed; width: 300px; max-width: calc(100vw - 16px); max-height: calc(100vh - 88px); overflow-y: auto; overscroll-behavior: contain; padding: 8px 10px 10px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18); pointer-events: auto; }
.dshbw-head { display: flex; align-items: center; gap: 3px; min-height: 24px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.dshbw-head:active { cursor: grabbing; }
.dshbw-head:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 6px; }
.dshbw-grip { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 22px; color: var(--dsw-alias-label-secondary); opacity: 0.65; flex: none; }
.dshbw-title { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.dshbw-spacer { flex: 1 1 auto; }
.dshbw-iconbtn { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; flex: none; }
.dshbw-iconbtn:hover:not([disabled]) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dshbw-iconbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dshbw-iconbtn[disabled] { cursor: default; opacity: 0.6; }
.dshbw-iconbtn[aria-expanded="true"], .dshbw-iconbtn.is-on { color: var(--dsw-alias-brand-primary); }
.dshbw-iconbtn.is-warn { color: var(--dsw-alias-state-warn-primary); }
@keyframes dshbw-spin { to { transform: rotate(360deg); } }
.dshbw-spin { animation: dshbw-spin 0.9s linear infinite; }
.dshbw-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 6px 2px 8px; }
.dshbw-balance { min-width: 0; flex: 1 1 auto; }
.dshbw-amount { font-size: 21px; font-weight: 650; line-height: 1.15; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.dshbw-amount.is-small { font-size: 13px; font-weight: 600; line-height: 1.35; white-space: normal; }
.dshbw-sub { margin-top: 2px; font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.3; }
.dshbw-status { flex: none; max-width: 160px; display: flex; flex-direction: column; align-items: flex-end; gap: 3px; text-align: right; }
.dshbw-chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
.dshbw-chip.is-cheap { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.dshbw-chip.is-peak { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent); }
.dshbw-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; display: inline-block; flex: none; }
.dshbw-count { font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.25; font-variant-numeric: tabular-nums; }
.dshbw-count.is-warn { color: var(--dsw-alias-state-warn-primary); font-weight: 600; }
.dshbw-alert { display: flex; align-items: flex-start; gap: 6px; margin: 0 0 8px; padding: 6px 8px; border-radius: 8px; color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, transparent); font-size: 11px; line-height: 1.3; }
.dshbw-alert-icon { flex: none; margin-top: 1px; }
.dshbw-alert-title { font-weight: 600; font-variant-numeric: tabular-nums; }
.dshbw-alert-when { margin-top: 1px; font-weight: 400; opacity: 0.9; }
.dshbw-timeline { display: flex; height: 6px; margin: 2px 2px 0; border-radius: 4px; overflow: hidden; background: var(--dsw-alias-bg-layer-2); }
.dshbw-seg { height: 100%; flex: none; }
.dshbw-seg.is-cheap { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 75%, transparent); }
.dshbw-seg.is-peak { background: var(--dsw-alias-state-warn-primary); }
.dshbw-ticks { display: flex; justify-content: space-between; gap: 2px; padding: 3px 2px 0; font-size: 11px; line-height: 1.2; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.dshbw-schedule { display: flex; align-items: flex-start; gap: 4px; margin-top: 7px; padding-top: 7px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 11px; line-height: 1.35; color: var(--dsw-alias-label-secondary); }
.dshbw-schedule-icon { flex: none; margin-top: 1px; opacity: 0.8; }
.dshbw-details { margin-top: 6px; padding-top: 7px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 11px; line-height: 1.45; color: var(--dsw-alias-label-secondary); user-select: text; -webkit-user-select: text; }
.dshbw-details p { margin: 0 0 5px; }
.dshbw-details p:last-child { margin-bottom: 0; }
.dshbw-link { color: var(--dsw-alias-brand-primary); text-decoration: none; }
.dshbw-link:hover { text-decoration: underline; }
.dshbw-retry { margin-left: 4px; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-brand-primary); cursor: pointer; font: inherit; text-decoration: underline; }
.dshbw-retry:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); border-radius: 3px; }
.dshbw-pill { position: fixed; display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.16); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 11px; font-weight: 600; line-height: 1.3; cursor: pointer; pointer-events: auto; white-space: nowrap; }
.dshbw-pill:hover { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.dshbw-pill:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dshbw-pill-warn { color: var(--dsw-alias-state-warn-primary); font-variant-numeric: tabular-nums; }
.dshbw-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.dshbw-dockwrap { display: flex; align-items: stretch; gap: 1px; width: 100%; min-width: 0; }
.dshbw-dockmain { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 5px 8px; border: 0; border-radius: 8px; background: transparent; color: inherit; text-align: left; cursor: pointer; font: inherit; }
.dshbw-dockmain:hover { background: var(--dsw-alias-bg-layer-2); }
.dshbw-dockmain:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dshbw-dockicon { position: relative; flex: none; display: inline-flex; width: 20px; height: 20px; color: var(--dsw-alias-label-secondary); }
.dshbw-dockbadge { position: absolute; right: -1px; bottom: -1px; width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--dsw-alias-bg-base); background: currentColor; }
.dshbw-dockbadge.is-cheap { color: var(--dsw-alias-state-success-primary); }
.dshbw-dockbadge.is-peak, .dshbw-dockbadge.is-warn { color: var(--dsw-alias-state-warn-primary); }
.dshbw-dockbadge.is-warn { box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent); }
.dshbw-docktext { min-width: 0; display: flex; flex-direction: column; gap: 0; }
.dshbw-dockline { display: flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.dshbw-dockstate { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.dshbw-dockline.is-peak .dshbw-dockstate { color: var(--dsw-alias-state-warn-primary); }
.dshbw-docksub { font-size: 11px; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; font-variant-numeric: tabular-nums; }
.dshbw-docksub.is-warn { color: var(--dsw-alias-state-warn-primary); font-weight: 600; }
.dshbw-dockrail { display: flex; justify-content: center; width: 100%; }
.dshbw-railbtn { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dshbw-railbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dshbw-railbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) { .dshbw-spin { animation: none; } }
`;

    function Icon(props) {
      const size = props.size || 14;
      const base = {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block' },
      };
      const stroke = Object.assign({}, base, {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.35,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      });
      switch (props.name) {
        case 'grip':
          return h(
            'svg',
            base,
            h('circle', { cx: 5.5, cy: 4.5, r: 1, fill: 'currentColor' }),
            h('circle', { cx: 10.5, cy: 4.5, r: 1, fill: 'currentColor' }),
            h('circle', { cx: 5.5, cy: 8, r: 1, fill: 'currentColor' }),
            h('circle', { cx: 10.5, cy: 8, r: 1, fill: 'currentColor' }),
            h('circle', { cx: 5.5, cy: 11.5, r: 1, fill: 'currentColor' }),
            h('circle', { cx: 10.5, cy: 11.5, r: 1, fill: 'currentColor' })
          );
        case 'refresh':
          return h(
            'svg',
            stroke,
            h('path', { d: 'M13 8a5 5 0 1 1-1.45-3.54' }),
            h('path', { d: 'M13 2.8v2.8h-2.8' })
          );
        case 'bell':
          return h(
            'svg',
            stroke,
            h('path', { d: 'M3.9 11.2h8.2c-.9-.9-1.2-1.8-1.2-3.2 0-2.1-1-3.7-2.9-3.7S5.1 5.9 5.1 8c0 1.4-.3 2.3-1.2 3.2z' }),
            h('path', { d: 'M6.6 12.6a1.5 1.5 0 0 0 2.8 0' })
          );
        case 'info':
          return h(
            'svg',
            stroke,
            h('circle', { cx: 8, cy: 8, r: 5.5 }),
            h('path', { d: 'M8 7.2v3.3' }),
            h('circle', { cx: 8, cy: 5, r: 0.8, fill: 'currentColor', stroke: 'none' })
          );
        case 'warning':
          return h(
            'svg',
            stroke,
            h('path', { d: 'M8 2.4 14 13H2L8 2.4z' }),
            h('path', { d: 'M8 6.4v3.2' }),
            h('circle', { cx: 8, cy: 11.5, r: 0.75, fill: 'currentColor', stroke: 'none' })
          );
        case 'dock':
          return h(
            'svg',
            stroke,
            h('rect', { x: 2, y: 2.5, width: 12, height: 11, rx: 2 }),
            h('path', { d: 'M6.3 2.5v11' })
          );
        case 'undock':
          return h(
            'svg',
            stroke,
            h('path', { d: 'M9.3 2.8H13v3.7' }),
            h('path', { d: 'M13 2.8 8.4 7.4' }),
            h('path', { d: 'M2.8 13.2h10.4' })
          );
        case 'minus':
          return h('svg', stroke, h('path', { d: 'M3.5 8h9' }));
        case 'clock':
          return h(
            'svg',
            stroke,
            h('circle', { cx: 8, cy: 8, r: 5.5 }),
            h('path', { d: 'M8 4.8V8l2.2 1.3' })
          );
        case 'coin':
          return h(
            'svg',
            Object.assign({}, stroke, { strokeWidth: 1.25 }),
            h('circle', { cx: 8, cy: 8, r: 5.6 }),
            h('path', { d: 'M5.5 5.1 8 7.9l2.5-2.8M8 7.9v3.6M6.1 9.3h3.8M6.1 10.9h3.8' })
          );
        default:
          return null;
      }
    }

    function IconButton(props) {
      const className = 'dshbw-iconbtn' + (props.className ? ' ' + props.className : '');
      return h(
        'button',
        {
          type: 'button',
          className,
          title: props.title || props.label,
          'aria-label': props.label,
          'aria-expanded': props.expanded,
          disabled: props.disabled,
          onClick: props.onClick,
        },
        props.children
      );
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, DICTS), 'balance-widget: dictionaries');
      const t = ctx.locale.bind(NS);
      const subscribeLocale = (listener) => ctx.locale.subscribe(listener);
      const getLocaleSnapshot = () => ctx.locale.getSnapshot();

      const readSaved = () => {
        try {
          const raw = window.localStorage.getItem(LAYOUT_KEY);
          if (!raw) return {};
          const parsed = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
          return {};
        }
      };
      const saved = readSaved();
      const initialDocked = saved.docked === true;
      let state = {
        now: Date.now(),
        viewport: { w: window.innerWidth || 1280, h: window.innerHeight || 720 },
        balanceStatus: 'loading',
        wallets: [],
        bonusWallets: [],
        balanceUpdatedAt: null,
        balanceError: false,
        refreshing: false,
        docked: initialDocked,
        collapsed: initialDocked ? false : saved.collapsed === true,
        pos: typeof saved.x === 'number' && typeof saved.y === 'number' ? { x: saved.x, y: saved.y } : null,
        detailsOpen: false,
        focusRequest: null,
        notificationPermission: readNotificationPermission(),
      };
      let notifiedKey = null;
      try {
        notifiedKey = window.localStorage.getItem(NOTIFIED_KEY);
      } catch {
        notifiedKey = null;
      }
      const listeners = new Set();

      function emit() {
        for (const listener of [...listeners]) {
          try {
            listener();
          } catch {
            // A broken listener must not break the other subscribed views.
          }
        }
      }

      function set(patch) {
        state = Object.assign({}, state, patch);
        emit();
      }

      function persist() {
        try {
          const value = { docked: state.docked, collapsed: state.collapsed };
          if (state.pos) {
            value.x = state.pos.x;
            value.y = state.pos.y;
          }
          window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(value));
        } catch {
          // Layout persistence is best effort; the widget still works.
        }
      }

      let fetching = false;
      let lastBalanceFetch = 0;
      let accountRevision = 0;

      async function refreshBalance() {
        if (fetching) return;
        fetching = true;
        const revisionAtStart = accountRevision;
        set({ refreshing: true, balanceError: false });
        try {
          const locale = ctx.locale.getSnapshot();
          const metadata = {
            version: CLIENT_VERSION,
            locale: String((locale && locale.active) || 'en'),
            timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
          };
          const result = await ctx.remote.account.getBalance(metadata);
          if (!result || result.ok !== true) throw new Error('remote.account.getBalance failed');
          const value = result.value;
          if (value === null) {
            set({ balanceStatus: 'signedout', wallets: [], bonusWallets: [], balanceUpdatedAt: null, balanceError: false });
          } else if (value && value.status === 'ready') {
            set({
              balanceStatus: 'ready',
              wallets: Array.isArray(value.value) ? value.value : [],
              bonusWallets: Array.isArray(value.bonusWallets) ? value.bonusWallets : [],
              balanceUpdatedAt: Date.now(),
              balanceError: false,
            });
          } else {
            set({
              balanceStatus: state.balanceStatus === 'ready' ? 'ready' : 'failed',
              balanceError: true,
            });
          }
        } catch (error) {
          console.warn('[balance-widget] balance refresh failed:', error);
          set({
            balanceStatus: state.balanceStatus === 'ready' ? 'ready' : 'failed',
            balanceError: true,
          });
        } finally {
          fetching = false;
          lastBalanceFetch = Date.now();
          set({ refreshing: false });
          if (revisionAtStart !== accountRevision) {
            // The account changed while this request was in flight; read again.
            lastBalanceFetch = 0;
            void refreshBalance();
          }
        }
      }

      // The account page emits this after sign-in, sign-out, and profile updates.
      // Reading the balance again keeps the widget from showing a stale account.
      ctx.on('account-ui/change', () => {
        accountRevision += 1;
        lastBalanceFetch = 0;
        void refreshBalance();
      });

      async function requestNotifications() {
        if (typeof Notification === 'undefined') {
          set({ notificationPermission: 'unsupported' });
          return;
        }
        try {
          const permission = await Notification.requestPermission();
          set({ notificationPermission: permission || readNotificationPermission() });
        } catch (error) {
          console.warn('[balance-widget] notification permission request failed:', error);
          set({ notificationPermission: readNotificationPermission() });
        }
      }

      function maybeNotifyPeak(schedule, now) {
        if (!schedule.alertActive) return;
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
        const key = String(schedule.nextPeakStart);
        if (notifiedKey === key) return;
        try {
          const formatter = getTimeFormatter(ctx.locale.getSnapshot().active || 'en');
          const notification = new Notification(t('notifyTitle'), {
            body: t('notifyBody', {
              time: fmtClock(schedule.nextPeakStart - now),
              start: formatter.format(new Date(schedule.nextPeakStart)),
              end: formatter.format(new Date(schedule.nextPeakEnd)),
            }),
            tag: 'dsh-balance-widget-' + key,
          });
          notification.onclick = () => {
            try {
              window.focus();
              notification.close();
            } catch {
              // Ignore window focus or close failures.
            }
          };
        } catch (error) {
          console.warn('[balance-widget] notification failed:', error);
        }
        notifiedKey = key;
        try {
          window.localStorage.setItem(NOTIFIED_KEY, key);
        } catch {
          // The in-app banner still works without persistence.
        }
      }

      function tick() {
        const now = Date.now();
        const permission = readNotificationPermission();
        const patch = {
          now,
          viewport: { w: window.innerWidth || 1280, h: window.innerHeight || 720 },
        };
        if (permission !== state.notificationPermission) patch.notificationPermission = permission;
        set(patch);
        maybeNotifyPeak(buildSchedule(now), now);
        if (!fetching && now - lastBalanceFetch >= REFRESH_MS) void refreshBalance();
      }

      const store = {
        getState: () => state,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        toggleCollapsed: () => {
          const collapsed = !state.collapsed;
          set({ collapsed, focusRequest: collapsed ? 'pill' : 'header' });
          persist();
        },
        setDocked: (value) => {
          set({ docked: value, collapsed: false, focusRequest: value ? 'dock' : 'header' });
          persist();
        },
        toggleDetails: () => set({ detailsOpen: !state.detailsOpen }),
        setPosition: (x, y) => set({ pos: { x, y } }),
        commit: () => persist(),
        consumeFocus: () => {
          if (state.focusRequest !== null) set({ focusRequest: null });
        },
      };

      function balanceShortText(current) {
        if (current.balanceStatus === 'ready') return walletText(current.wallets) || '—';
        if (current.balanceStatus === 'loading') return '…';
        return '—';
      }

      function OverlayWidget() {
        const current = useSyncExternalStore(store.subscribe, store.getState);
        const localeSnapshot = useSyncExternalStore(subscribeLocale, getLocaleSnapshot);
        const cardRef = useRef(null);
        const dragRef = useRef(null);
        const headerRef = useRef(null);
        const pillRef = useRef(null);

        const dragStart = (event) => {
          if (event.button !== undefined && event.button !== 0) return;
          const target = event.target;
          if (target && typeof target.closest === 'function' && target.closest('button, a, input, summary')) return;
          const card = cardRef.current;
          if (!card) return;
          const rect = card.getBoundingClientRect();
          dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            left: rect.left,
            top: rect.top,
            moved: false,
          };
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture is optional for the drag to work.
          }
          event.preventDefault();
        };

        const dragMove = (event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          const dx = event.clientX - drag.startX;
          const dy = event.clientY - drag.startY;
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
          drag.moved = true;
          const card = cardRef.current;
          const rect = card ? card.getBoundingClientRect() : null;
          const width = rect ? rect.width : CARD_WIDTH;
          const height = rect ? rect.height : 180;
          const maxX = Math.max(4, window.innerWidth - width - 4);
          const maxY = Math.max(4, window.innerHeight - height - 4);
          store.setPosition(clamp(drag.left + dx, 4, maxX), clamp(drag.top + dy, 4, maxY));
        };

        const dragEnd = (event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          dragRef.current = null;
          if (drag.moved) store.commit();
          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            // Ignore a pointer capture that was never granted.
          }
        };

        const onHeaderKeyDown = (event) => {
          if (event.target !== event.currentTarget) return;
          const directions = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
          };
          const direction = directions[event.key];
          if (!direction) return;
          event.preventDefault();
          const card = cardRef.current;
          const rect = card ? card.getBoundingClientRect() : null;
          const width = rect ? rect.width : CARD_WIDTH;
          const height = rect ? rect.height : 180;
          const step = event.shiftKey ? 48 : 12;
          const currentX = current.pos ? current.pos.x : rect ? rect.left : 0;
          const currentY = current.pos ? current.pos.y : rect ? rect.top : 0;
          const maxX = Math.max(4, window.innerWidth - width - 4);
          const maxY = Math.max(4, window.innerHeight - height - 4);
          store.setPosition(clamp(currentX + direction[0] * step, 4, maxX), clamp(currentY + direction[1] * step, 4, maxY));
          store.commit();
        };

        // Re-clamp after content growth (alert or details) and window resizes so
        // the alert banner can never end up outside the visible space.
        useLayoutEffect(() => {
          if (current.docked || current.collapsed || !current.pos) return;
          const card = cardRef.current;
          if (!card) return;
          const rect = card.getBoundingClientRect();
          const maxX = Math.max(4, window.innerWidth - rect.width - 4);
          const maxY = Math.max(4, window.innerHeight - rect.height - 4);
          const nextX = clamp(current.pos.x, 4, maxX);
          const nextY = clamp(current.pos.y, 4, maxY);
          if (Math.abs(nextX - current.pos.x) > 0.5 || Math.abs(nextY - current.pos.y) > 0.5) {
            store.setPosition(nextX, nextY);
          }
        });

        // Collapse, expand, dock and undock unmount the button that was just
        // activated. Move keyboard focus to the matching control of the new view.
        useLayoutEffect(() => {
          if (current.docked) return;
          if (current.focusRequest === 'pill' && current.collapsed) {
            if (pillRef.current) pillRef.current.focus({ preventScroll: true });
            store.consumeFocus();
          } else if (current.focusRequest === 'header' && !current.collapsed) {
            if (headerRef.current) headerRef.current.focus({ preventScroll: true });
            store.consumeFocus();
          }
        });

        if (current.docked) return null;

        const activeLocale = localeSnapshot.active || 'en';
        const formatter = getTimeFormatter(activeLocale);
        const localTime = (ms) => formatter.format(new Date(ms));
        const schedule = buildSchedule(current.now);
        const viewport = current.viewport || { w: 1280, h: 720 };
        const width = Math.min(CARD_WIDTH, Math.max(120, viewport.w - 16));
        const positionStyle = current.pos
          ? {
              left: clamp(current.pos.x, 4, Math.max(4, viewport.w - width - 4)) + 'px',
              top: clamp(current.pos.y, 4, Math.max(4, viewport.h - 40)) + 'px',
            }
          : { right: '16px', top: '72px' };

        if (current.collapsed) {
          const collapsedState = schedule.currentPeak ? t('expensive') : t('cheap');
          const collapsedAlert = schedule.alertActive
            ? '. ' + t('alertTitle', { time: fmtClock(schedule.nextPeakStart - current.now) })
            : '';
          return h(
            React.Fragment,
            null,
            h('style', { 'data-dsh-balance-widget': '' }, CSS),
            h(
              'button',
              {
                ref: pillRef,
                type: 'button',
                className: 'dshbw-root dshbw-pill',
                style: positionStyle,
                title: t('expand'),
                'aria-label': t('openWidget') + ': ' + balanceShortText(current) + ', ' + collapsedState + collapsedAlert,
                onClick: () => store.toggleCollapsed(),
              },
              h('span', {
                className: 'dshbw-dot',
                style: {
                  color: schedule.currentPeak
                    ? 'var(--dsw-alias-state-warn-primary)'
                    : 'var(--dsw-alias-state-success-primary)',
                },
              }),
              h('span', null, balanceShortText(current)),
              h(
                'span',
                { className: schedule.alertActive ? 'dshbw-pill-warn' : '' },
                schedule.alertActive
                  ? t('alertShort', { time: fmtClock(schedule.nextPeakStart - current.now) })
                  : schedule.currentPeak
                    ? t('expensive')
                    : t('cheap')
              )
            ),
            h(
              'span',
              { className: 'dshbw-sr', 'aria-live': 'polite' },
              schedule.alertActive ? t('alertAnnounce', { start: localTime(schedule.nextPeakStart) }) : ''
            )
          );
        }

        const amountText = walletText(current.wallets);
        const bonusText = walletText(current.bonusWallets);
        let mainAmount;
        let mainSmall = false;
        let subText = '';
        if (current.balanceStatus === 'ready') {
          mainAmount = amountText || '—';
          mainSmall = mainAmount.length > 12;
          if (hasPositiveBonus(current.bonusWallets)) {
            subText = t('bonusLabel') + ': ' + bonusText;
          } else if (current.balanceUpdatedAt) {
            subText = t('updated', { time: localTime(current.balanceUpdatedAt) });
          }
          if (current.balanceError) {
            subText = subText ? subText + ' · ' + t('balanceUnavailable') : t('balanceUnavailable');
          }
        } else if (current.balanceStatus === 'loading') {
          mainAmount = '…';
          subText = t('loading');
        } else if (current.balanceStatus === 'signedout') {
          mainAmount = t('signedOut');
          mainSmall = true;
          subText = t('signedOutHint');
        } else {
          mainAmount = t('refreshFailed');
          mainSmall = true;
          subText = t('balanceUnavailable');
        }

        let countText;
        let countWarn = false;
        if (schedule.alertActive) {
          countText = t('alertShort', { time: fmtClock(schedule.nextPeakStart - current.now) });
          countWarn = true;
        } else if (schedule.currentPeak) {
          countText = t('untilCheap', { time: fmtDuration(schedule.currentEnd - current.now, t) });
        } else {
          countText = t('untilRise', { time: fmtDuration(schedule.currentEnd - current.now, t) });
        }

        const permission = current.notificationPermission;
        const notificationsTitle =
          permission === 'granted'
            ? t('notificationsOn')
            : permission === 'denied'
              ? t('notificationsBlocked')
              : permission === 'unsupported'
                ? t('notificationsUnsupported')
                : t('notifications');
        const bellDisabled = permission !== 'default';
        const windowsText = describePeakWindows(current.now, localTime);

        const retryButton =
          current.balanceStatus === 'failed' || current.balanceError
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dshbw-retry',
                  onClick: () => {
                    void refreshBalance();
                  },
                },
                t('retry')
              )
            : null;

        const header = h(
          'div',
          {
            ref: headerRef,
            className: 'dshbw-head',
            tabIndex: 0,
            role: 'group',
            title: t('moveHandle'),
            'aria-label': t('moveHandle'),
            onKeyDown: onHeaderKeyDown,
            onPointerDown: dragStart,
            onPointerMove: dragMove,
            onPointerUp: dragEnd,
            onPointerCancel: dragEnd,
          },
          h('span', { className: 'dshbw-grip' }, h(Icon, { name: 'grip' })),
          h('span', { className: 'dshbw-title' }, t('title')),
          h('span', { className: 'dshbw-spacer' }),
          h(
            IconButton,
            {
              label: current.detailsOpen ? t('detailsOn') : t('details'),
              title: current.detailsOpen ? t('detailsOn') : t('details'),
              expanded: current.detailsOpen,
              onClick: () => store.toggleDetails(),
            },
            h(Icon, { name: 'info', size: 14 })
          ),
          h(
            IconButton,
            {
              label: notificationsTitle,
              title: notificationsTitle,
              disabled: bellDisabled,
              className: permission === 'granted' ? 'is-on' : permission === 'denied' ? 'is-warn' : '',
              onClick: () => {
                void requestNotifications();
              },
            },
            h(Icon, { name: 'bell', size: 14 })
          ),
          h(
            IconButton,
            {
              label: current.refreshing ? t('refreshBusy') : t('refresh'),
              title: current.refreshing ? t('refreshBusy') : t('refresh'),
              disabled: current.refreshing,
              onClick: () => {
                void refreshBalance();
              },
            },
            h('span', { className: current.refreshing ? 'dshbw-spin' : '' }, h(Icon, { name: 'refresh', size: 14 }))
          ),
          h(
            IconButton,
            {
              label: t('dock'),
              title: t('dock'),
              onClick: () => store.setDocked(true),
            },
            h(Icon, { name: 'dock', size: 14 })
          ),
          h(
            IconButton,
            {
              label: t('collapse'),
              title: t('collapse'),
              onClick: () => store.toggleCollapsed(),
            },
            h(Icon, { name: 'minus', size: 14 })
          )
        );

        const main = h(
          'div',
          { className: 'dshbw-main' },
          h(
            'div',
            { className: 'dshbw-balance' },
            h(
              'div',
              {
                className: 'dshbw-amount' + (mainSmall ? ' is-small' : ''),
                title:
                  current.balanceStatus === 'ready' && current.balanceUpdatedAt
                    ? t('updated', { time: localTime(current.balanceUpdatedAt) })
                    : undefined,
              },
              mainAmount
            ),
            subText
              ? h(
                  'div',
                  { className: 'dshbw-sub' },
                  subText,
                  retryButton
                )
              : null
          ),
          h(
            'div',
            { className: 'dshbw-status' },
            h(
              'span',
              { className: 'dshbw-chip ' + (schedule.currentPeak ? 'is-peak' : 'is-cheap') },
              h('span', { className: 'dshbw-dot' }),
              schedule.currentPeak ? t('expensive') : t('cheap')
            ),
            h('span', { className: 'dshbw-count' + (countWarn ? ' is-warn' : '') }, countText)
          )
        );

        const alertBox = schedule.alertActive
          ? h(
              'div',
              { className: 'dshbw-alert' },
              h('span', { className: 'dshbw-alert-icon' }, h(Icon, { name: 'warning', size: 14 })),
              h(
                'div',
                null,
                h(
                  'div',
                  { className: 'dshbw-alert-title' },
                  t('alertTitle', { time: fmtClock(schedule.nextPeakStart - current.now) })
                ),
                h(
                  'div',
                  { className: 'dshbw-alert-when' },
                  t('alertWhen', {
                    start: localTime(schedule.nextPeakStart),
                    end: localTime(schedule.nextPeakEnd),
                  })
                )
              )
            )
          : null;

        const timeline = h(
          'div',
          { className: 'dshbw-timeline', role: 'img', 'aria-label': t('timelineAria') },
          schedule.timeline.map((segment, index) =>
            h('div', {
              key: index,
              className: 'dshbw-seg ' + (segment.peak ? 'is-peak' : 'is-cheap'),
              style: { width: segment.width.toFixed(3) + '%' },
              title:
                (segment.peak ? t('expensive') : t('cheap')) +
                ': ' +
                localTime(segment.start) +
                '–' +
                localTime(segment.end),
            })
          )
        );

        const ticks = h(
          'div',
          { className: 'dshbw-ticks' },
          [0, 6, 12, 18, 24].map((hours, index) =>
            h('span', { key: index }, localTime(current.now + hours * HOUR))
          )
        );

        const scheduleRow = h(
          'div',
          { className: 'dshbw-schedule', title: t('rules') },
          h('span', { className: 'dshbw-schedule-icon' }, h(Icon, { name: 'clock', size: 12 })),
          h('span', null, t('peakSchedule', { windows: windowsText }))
        );

        const details = current.detailsOpen
          ? h(
              'div',
              { className: 'dshbw-details' },
              h('p', null, t('rules')),
              h('p', null, t('calendarNote')),
              h('p', null, t('dragHint')),
              current.balanceStatus === 'ready' && current.balanceUpdatedAt
                ? h('p', null, t('updated', { time: localTime(current.balanceUpdatedAt) }))
                : null,
              current.balanceError ? h('p', null, t('refreshFailed')) : null,
              h(
                'p',
                null,
                h(
                  'a',
                  {
                    className: 'dshbw-link',
                    href: PRICING_URL,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  t('source') + ' ↗'
                )
              )
            )
          : null;

        return h(
          React.Fragment,
          null,
          h('style', { 'data-dsh-balance-widget': '' }, CSS),
          h(
            'div',
            {
              ref: cardRef,
              className: 'dshbw-root dshbw-card',
              'data-dsh-balance-widget': '',
              style: positionStyle,
            },
            header,
            main,
            alertBox,
            timeline,
            ticks,
            scheduleRow,
            details,
            h(
              'span',
              { className: 'dshbw-sr', 'aria-live': 'polite' },
              schedule.alertActive ? t('alertAnnounce', { start: localTime(schedule.nextPeakStart) }) : ''
            )
          )
        );
      }

      function FooterWidget(props) {
        const current = useSyncExternalStore(store.subscribe, store.getState);
        const localeSnapshot = useSyncExternalStore(subscribeLocale, getLocaleSnapshot);
        const dockRef = useRef(null);
        const previousWideRef = useRef(null);
        const wide = props && props.wide !== false;

        useLayoutEffect(() => {
          if (current.docked && current.focusRequest === 'dock') {
            if (dockRef.current) dockRef.current.focus({ preventScroll: true });
            store.consumeFocus();
          } else if (
            current.docked &&
            previousWideRef.current !== null &&
            previousWideRef.current !== wide &&
            document.activeElement === document.body
          ) {
            // The sidebar expanded or collapsed while its docked control was
            // focused; the old button is gone, so focus its replacement.
            if (dockRef.current) dockRef.current.focus({ preventScroll: true });
          }
          previousWideRef.current = current.docked ? wide : null;
        });

        if (!current.docked) return null;

        const activeLocale = localeSnapshot.active || 'en';
        const formatter = getTimeFormatter(activeLocale);
        const localTime = (ms) => formatter.format(new Date(ms));
        const schedule = buildSchedule(current.now);
        const amount = balanceShortText(current);
        const stateText = schedule.currentPeak ? t('expensive') : t('cheap');
        let subText;
        if (schedule.alertActive) {
          subText = t('alertShort', { time: fmtClock(schedule.nextPeakStart - current.now) });
        } else if (schedule.currentPeak) {
          subText = t('untilCheap', { time: fmtDuration(schedule.currentEnd - current.now, t) });
        } else {
          subText = t('untilRise', { time: fmtDuration(schedule.currentEnd - current.now, t) });
        }
        const badgeClass =
          'dshbw-dockbadge ' +
          (schedule.alertActive ? 'is-warn' : schedule.currentPeak ? 'is-peak' : 'is-cheap');
        const railTitle = amount + ' · ' + stateText + ' — ' + subText + ' · ' + t('dockedHint');
        const railLabel =
          (schedule.alertActive
            ? t('alertTitle', { time: fmtClock(schedule.nextPeakStart - current.now) }) + '. '
            : '') +
          t('undock') + ': ' + amount + ', ' + stateText;

        if (!wide) {
          return h(
            React.Fragment,
            null,
            h('style', { 'data-dsh-balance-widget': '' }, CSS),
            h(
              'div',
              { className: 'dshbw-root dshbw-dockrail' },
              h(
                'button',
                {
                  ref: dockRef,
                  type: 'button',
                  className: 'dshbw-railbtn',
                  title: railTitle,
                  'aria-label': railLabel,
                  onClick: () => store.setDocked(false),
                },
                h(Icon, { name: 'coin', size: 18 }),
                h('span', { className: badgeClass })
              ),
              h(
                'span',
                { className: 'dshbw-sr', 'aria-live': 'polite' },
                schedule.alertActive ? t('alertAnnounce', { start: localTime(schedule.nextPeakStart) }) : ''
              )
            )
          );
        }

        return h(
          React.Fragment,
          null,
          h('style', { 'data-dsh-balance-widget': '' }, CSS),
          h(
            'div',
            { className: 'dshbw-root dshbw-dockwrap' },
            h(
              'button',
              {
                ref: dockRef,
                type: 'button',
                className: 'dshbw-dockmain',
                title: t('dockedHint'),
                onClick: () => store.setDocked(false),
              },
              h(
                'span',
                { className: 'dshbw-dockicon' },
                h(Icon, { name: 'coin', size: 18 }),
                h('span', { className: badgeClass })
              ),
              h(
                'span',
                { className: 'dshbw-docktext' },
                h(
                  'span',
                  { className: 'dshbw-dockline' + (schedule.currentPeak ? ' is-peak' : '') },
                  h('span', null, amount),
                  h('span', { className: 'dshbw-dockstate' }, '· ' + stateText)
                ),
                h('span', { className: 'dshbw-docksub' + (schedule.alertActive ? ' is-warn' : '') }, subText)
              )
            ),
            h(
              IconButton,
              {
                label: t('undock'),
                title: t('undock'),
                onClick: () => store.setDocked(false),
              },
              h(Icon, { name: 'undock', size: 14 })
            ),
            h(
              'span',
              { className: 'dshbw-sr', 'aria-live': 'polite' },
              schedule.alertActive ? t('alertAnnounce', { start: localTime(schedule.nextPeakStart) }) : ''
            )
          )
        );
      }

      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          {
            name: 'shell.overlay',
            id: 'balance-widget',
            order: 60,
          },
          OverlayWidget
        )
      );

      ctx.slots.inject('sidebar.footer.action', () =>
        ctx.slots.register(
          {
            name: 'sidebar.footer.action',
            id: 'balance-widget',
            order: 10,
          },
          FooterWidget
        )
      );

      ctx.effect(() => {
        tick();
        const interval = window.setInterval(tick, 1000);
        const onVisible = () => {
          if (document.visibilityState === 'visible') {
            tick();
            if (Date.now() - lastBalanceFetch > 30000) void refreshBalance();
          }
        };
        const onFocus = () => {
          if (Date.now() - lastBalanceFetch > 30000) void refreshBalance();
        };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', onFocus);
        return () => {
          window.clearInterval(interval);
          document.removeEventListener('visibilitychange', onVisible);
          window.removeEventListener('focus', onFocus);
        };
      }, 'balance-widget: polling');
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.account'],
      apply,
      __test: {
        DICTS,
        HOLIDAY_RANGES,
        HOLIDAYS,
        WARN_MS,
        buildSchedule,
        segmentsForBeijingDate,
        describePeakWindows,
        formatBalance,
        fmtClock,
        fmtDuration,
      },
    };
  },
});
